package tn.esprit.spring.demandecourse.service;

import tn.esprit.spring.demandecourse.dto.DemandeCourseRequest;
import tn.esprit.spring.demandecourse.exception.InvalidStateException;
import tn.esprit.spring.demandecourse.exception.ResourceNotFoundException;
import tn.esprit.spring.demandecourse.model.DemandeCourse;
import tn.esprit.spring.demandecourse.model.StatutDemande;
import tn.esprit.spring.demandecourse.repository.DemandeCourseRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
public class DemandeCourseService {

    private final DemandeCourseRepository repository;

    public DemandeCourseService(DemandeCourseRepository repository) {
        this.repository = repository;
    }

    // ---------- CREATE ----------
    public DemandeCourse creer(DemandeCourseRequest req) {
        DemandeCourse d = new DemandeCourse();
        d.setIdPassager(req.idPassager());
        appliquerTrajet(d, req);
        d.setStatut(StatutDemande.EN_ATTENTE);
        d.setDateCreation(Instant.now());
        return repository.save(d);
    }

    // ---------- READ ----------
    public List<DemandeCourse> lister(String idPassager, StatutDemande statut) {
        if (idPassager != null && statut != null) return repository.findByIdPassagerAndStatut(idPassager, statut);
        if (idPassager != null) return repository.findByIdPassager(idPassager);
        if (statut != null) return repository.findByStatut(statut);
        return repository.findAll();
    }

    /** Demandes encore disponibles pour le matching (utilisé par matching-service). */
    public List<DemandeCourse> listerActives() {
        return repository.findByStatut(StatutDemande.EN_ATTENTE);
    }

    public DemandeCourse trouver(String id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Demande de course introuvable : " + id));
    }

    // ---------- UPDATE ----------
    public DemandeCourse modifier(String id, DemandeCourseRequest req) {
        DemandeCourse d = trouver(id);
        if (d.getStatut() != StatutDemande.EN_ATTENTE) {
            throw new InvalidStateException("Seule une demande EN_ATTENTE peut être modifiée (statut actuel : " + d.getStatut() + ")");
        }
        appliquerTrajet(d, req);
        return repository.save(d);
    }

    /** Copie départ + destination de la requête vers la demande. */
    private void appliquerTrajet(DemandeCourse d, DemandeCourseRequest req) {
        d.setDepartAdresse(req.departAdresse());
        d.setDepartLatitude(req.departLatitude());
        d.setDepartLongitude(req.departLongitude());
        d.setDestinationAdresse(req.destinationAdresse());
        d.setDestinationLatitude(req.destinationLatitude());
        d.setDestinationLongitude(req.destinationLongitude());
    }

    public DemandeCourse changerStatut(String id, StatutDemande nouveau) {
        DemandeCourse d = trouver(id);
        if (!d.getStatut().peutPasserA(nouveau)) {
            throw new InvalidStateException("Transition interdite : " + d.getStatut() + " -> " + nouveau);
        }
        d.setStatut(nouveau);
        // TODO (asynchrone) : si nouveau == ANNULEE, publier RideRequestCancelled vers matching-service
        return repository.save(d);
    }

    public DemandeCourse annuler(String id) {
        return changerStatut(id, StatutDemande.ANNULEE);
    }

    // ---------- DELETE ----------
    public void supprimer(String id) {
        DemandeCourse d = trouver(id);
        if (d.getStatut() != StatutDemande.EN_ATTENTE && d.getStatut() != StatutDemande.ANNULEE) {
            throw new InvalidStateException("Impossible de supprimer une demande au statut " + d.getStatut());
        }
        repository.delete(d);
    }
}
