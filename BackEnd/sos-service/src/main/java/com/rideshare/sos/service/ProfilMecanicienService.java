package com.rideshare.sos.service;

import com.rideshare.sos.common.exception.ConflictException;
import com.rideshare.sos.common.exception.ResourceNotFoundException;
import com.rideshare.sos.dto.request.ProfilMecanicienRequest;
import com.rideshare.sos.dto.response.ProfilMecanicienResponse;
import com.rideshare.sos.entity.MLocation;
import com.rideshare.sos.keycloak.KeycloakAccountClient;
import com.rideshare.sos.mapper.ProfilMecanicienMapper;
import com.rideshare.sos.repository.DemandeSOSRepository;
import com.rideshare.sos.repository.InterventionRepository;
import com.rideshare.sos.repository.ProfilMecanicienRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ProfilMecanicienService {

    private final ProfilMecanicienRepository repository;
    private final DemandeSOSRepository demandeRepository;
    private final InterventionRepository interventionRepository;
    private final KeycloakAccountClient keycloakAccountClient;

    public ProfilMecanicienService(ProfilMecanicienRepository repository,
                                   DemandeSOSRepository demandeRepository,
                                   InterventionRepository interventionRepository,
                                   KeycloakAccountClient keycloakAccountClient) {
        this.repository = repository;
        this.demandeRepository = demandeRepository;
        this.interventionRepository = interventionRepository;
        this.keycloakAccountClient = keycloakAccountClient;
    }

    public ProfilMecanicienResponse create(ProfilMecanicienRequest request) {
        // 400 if the account does not exist in Keycloak or is not a MECANICIEN.
        keycloakAccountClient.verifierCompteMecanicien(request.idCompte());
        if (repository.existsByIdCompte(request.idCompte())) {
            throw new ConflictException("A mechanic profile already exists for account " + request.idCompte());
        }
        return ProfilMecanicienMapper.toResponse(repository.save(ProfilMecanicienMapper.toEntity(request)));
    }

    @Transactional(readOnly = true)
    public List<ProfilMecanicienResponse> findAll() {
        return repository.findAll().stream().map(ProfilMecanicienMapper::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ProfilMecanicienResponse findById(Long id) {
        return ProfilMecanicienMapper.toResponse(getEntity(id));
    }

    /** Profile of the given Keycloak account (JWT sub). */
    @Transactional(readOnly = true)
    public ProfilMecanicienResponse findByIdCompte(String idCompte) {
        return repository.findByIdCompte(idCompte)
                .map(ProfilMecanicienMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Mechanic profile for account", idCompte));
    }

    public ProfilMecanicienResponse update(Long id, ProfilMecanicienRequest request) {
        MLocation m = getEntity(id);
        keycloakAccountClient.verifierCompteMecanicien(request.idCompte());
        repository.findByIdCompte(request.idCompte())
                .filter(other -> !other.getId().equals(id))
                .ifPresent(other -> {
                    throw new ConflictException("Account " + request.idCompte()
                            + " is already linked to mechanic profile " + other.getId());
                });
        ProfilMecanicienMapper.updateEntity(m, request);
        return ProfilMecanicienMapper.toResponse(repository.save(m));
    }

    public void delete(Long id) {
        MLocation m = getEntity(id);
        if (demandeRepository.existsByIdMecanicien(id) || interventionRepository.existsByIdMecanicien(id)) {
            throw new ConflictException("Mechanic " + id + " is referenced by SOS requests or interventions");
        }
        repository.delete(m);
    }

    MLocation getEntity(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Mecanicien", id));
    }
}
