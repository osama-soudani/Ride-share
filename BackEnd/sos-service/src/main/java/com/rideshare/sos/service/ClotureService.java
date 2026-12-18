package com.rideshare.sos.service;

import com.rideshare.sos.common.exception.ConflictException;
import com.rideshare.sos.common.exception.ResourceNotFoundException;
import com.rideshare.sos.dto.request.InterventionRequest;
import com.rideshare.sos.dto.request.TerminerRequest;
import com.rideshare.sos.dto.response.DemandeSOSResponse;
import com.rideshare.sos.dto.response.InterventionResponse;
import com.rideshare.sos.entity.DemandeSOS;
import com.rideshare.sos.entity.Intervention;
import com.rideshare.sos.entity.enums.StatutDemandeSOS;
import com.rideshare.sos.mapper.DemandeSOSMapper;
import com.rideshare.sos.mapper.InterventionMapper;
import com.rideshare.sos.repository.DemandeSOSRepository;
import com.rideshare.sos.repository.InterventionRepository;
import com.rideshare.sos.repository.ProfilMecanicienRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.EnumSet;
import java.util.Set;

/** Closes the loop of an SOS request: finish (with intervention) or cancel. */
@Service
@Transactional
public class ClotureService {

    private static final Set<StatutDemandeSOS> CANCELABLE =
            EnumSet.of(StatutDemandeSOS.EN_ATTENTE, StatutDemandeSOS.ASSIGNEE, StatutDemandeSOS.EN_ROUTE);

    private final DemandeSOSRepository demandeRepository;
    private final ProfilMecanicienRepository mecanicienRepository;
    private final InterventionRepository interventionRepository;

    public ClotureService(DemandeSOSRepository demandeRepository,
                          ProfilMecanicienRepository mecanicienRepository,
                          InterventionRepository interventionRepository) {
        this.demandeRepository = demandeRepository;
        this.mecanicienRepository = mecanicienRepository;
        this.interventionRepository = interventionRepository;
    }

    /** The mechanic finished the repair: record the intervention, close the request, free the mechanic. */
    public InterventionResponse terminer(Long demandeId, TerminerRequest request) {
        DemandeSOS demande = getDemandeForUpdate(demandeId);
        if (demande.getStatut() != StatutDemandeSOS.ASSIGNEE) {
            throw new ConflictException("SOS request " + demandeId + " is " + demande.getStatut()
                    + ", only ASSIGNEE requests can be finished");
        }
        if (demande.getIdMecanicien() == null) {
            throw new ConflictException("SOS request " + demandeId + " has no assigned mechanic");
        }
        if (interventionRepository.existsByIdDemande(demandeId)) {
            throw new ConflictException("SOS request " + demandeId + " already has an intervention");
        }

        InterventionRequest interventionRequest = new InterventionRequest(
                demandeId, demande.getIdMecanicien(), request.diagnostic(), request.piecesRemplacees(),
                request.dureeMinutes(), request.coutFinal(), request.dateDebut(), request.dateFin());
        Intervention intervention = interventionRepository.save(InterventionMapper.toEntity(interventionRequest));

        demande.setStatut(StatutDemandeSOS.TERMINEE);
        demande.setDateCloture(Instant.now());
        demandeRepository.save(demande);

        freeMechanic(demande.getIdMecanicien());
        return InterventionMapper.toResponse(intervention);
    }

    /** The request is cancelled: close it and free the assigned mechanic, if any. */
    public DemandeSOSResponse annuler(Long demandeId) {
        DemandeSOS demande = getDemandeForUpdate(demandeId);
        if (!CANCELABLE.contains(demande.getStatut())) {
            throw new ConflictException("SOS request " + demandeId + " is " + demande.getStatut()
                    + ", it can no longer be cancelled");
        }

        demande.setStatut(StatutDemandeSOS.ANNULEE);
        demande.setDateCloture(Instant.now());
        DemandeSOS saved = demandeRepository.save(demande);

        if (demande.getIdMecanicien() != null) {
            freeMechanic(demande.getIdMecanicien());
        }
        return DemandeSOSMapper.toResponse(saved);
    }

    private void freeMechanic(Long idMecanicien) {
        mecanicienRepository.findByIdForUpdate(idMecanicien).ifPresent(m -> {
            m.setDisponible(true);
            mecanicienRepository.save(m);
        });
    }

    private DemandeSOS getDemandeForUpdate(Long id) {
        return demandeRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new ResourceNotFoundException("DemandeSOS", id));
    }
}