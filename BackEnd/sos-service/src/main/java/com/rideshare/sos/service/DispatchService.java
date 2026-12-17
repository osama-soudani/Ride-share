package com.rideshare.sos.service;

import com.rideshare.sos.common.exception.ConflictException;
import com.rideshare.sos.common.exception.ResourceNotFoundException;
import com.rideshare.sos.common.geo.GeometryUtils;
import com.rideshare.sos.dto.response.CandidatResponse;
import com.rideshare.sos.dto.response.DemandeSOSResponse;
import com.rideshare.sos.entity.DemandeSOS;
import com.rideshare.sos.entity.MLocation;
import com.rideshare.sos.entity.enums.StatutDemandeSOS;
import com.rideshare.sos.mapper.DemandeSOSMapper;
import com.rideshare.sos.repository.CandidatProjection;
import com.rideshare.sos.repository.DemandeSOSRepository;
import com.rideshare.sos.repository.ProfilMecanicienRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.HashSet;
import java.util.List;

@Service
@Transactional
public class DispatchService {

    private final DemandeSOSRepository demandeRepository;
    private final ProfilMecanicienRepository mecanicienRepository;
    private final EntityManager entityManager;

    public DispatchService(DemandeSOSRepository demandeRepository,
                           ProfilMecanicienRepository mecanicienRepository,
                           EntityManager entityManager) {
        this.demandeRepository = demandeRepository;
        this.mecanicienRepository = mecanicienRepository;
        this.entityManager = entityManager;
    }

    /** Suitable mechanics for a request, closest first. */
    @Transactional(readOnly = true)
    public List<CandidatResponse> findCandidates(Long demandeId) {
        DemandeSOS demande = demandeRepository.findById(demandeId)
                .orElseThrow(() -> new ResourceNotFoundException("DemandeSOS", demandeId));
        return toCandidates(demande);
    }

    /** Assigns the given mechanic, or the closest candidate when none is given. */
    public DemandeSOSResponse assign(Long demandeId, Long idMecanicien) {
        DemandeSOS demande = demandeRepository.findByIdForUpdate(demandeId)
                .orElseThrow(() -> new ResourceNotFoundException("DemandeSOS", demandeId));
        if (demande.getStatut() != StatutDemandeSOS.EN_ATTENTE) {
            throw new ConflictException("SOS request " + demandeId + " is " + demande.getStatut()
                    + ", only EN_ATTENTE requests can be assigned");
        }

        List<CandidatResponse> candidates = toCandidates(demande);
        if (candidates.isEmpty()) {
            throw new ConflictException("No available mechanic matches SOS request " + demandeId);
        }

        Long chosenId = idMecanicien;
        if (chosenId == null) {
            chosenId = candidates.get(0).idMecanicien();
        } else {
            mecanicienRepository.findById(chosenId)
                    .orElseThrow(() -> new ResourceNotFoundException("Mecanicien", idMecanicien));
            boolean isCandidate = candidates.stream().anyMatch(c -> c.idMecanicien().equals(idMecanicien));
            if (!isCandidate) {
                throw new ConflictException("Mechanic " + idMecanicien
                        + " is not a suitable candidate for SOS request " + demandeId);
            }
        }

        MLocation mecanicien = mecanicienRepository.findById(chosenId)
                .orElseThrow(() -> new ResourceNotFoundException("Mecanicien", idMecanicien));
        // Lock AND reload: he may have been taken since the search.
        entityManager.refresh(mecanicien, LockModeType.PESSIMISTIC_WRITE);
        if (!mecanicien.isDisponible()) {
            throw new ConflictException("Mechanic " + chosenId + " is no longer available");
        }

        mecanicien.setDisponible(false);
        demande.setIdMecanicien(chosenId);
        demande.setStatut(StatutDemandeSOS.ASSIGNEE);
        demande.setDateAssignation(Instant.now());
        mecanicienRepository.save(mecanicien);
        return DemandeSOSMapper.toResponse(demandeRepository.save(demande));
    }

    private List<CandidatResponse> toCandidates(DemandeSOS demande) {
        List<CandidatProjection> rows = mecanicienRepository.findCandidats(
                demande.getId(), PanneSpecialites.accepted(demande.getTypePanne()));
        return rows.stream().map(row -> {
            MLocation m = mecanicienRepository.findById(row.getId()).orElseThrow();
            double km = Math.round(row.getDistanceKm() * 100.0) / 100.0;
            return new CandidatResponse(m.getId(), m.getIdCompte(),
                    new HashSet<>(m.getSpecialites()), m.getNoteMoyenne(),
                    GeometryUtils.toDto(m.getPosition()), km);
        }).toList();
    }
}