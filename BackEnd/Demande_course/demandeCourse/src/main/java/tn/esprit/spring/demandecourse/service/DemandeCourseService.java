package tn.esprit.spring.demandecourse.service;

import tn.esprit.spring.demandecourse.dto.DemandeCourseRequest;
import tn.esprit.spring.demandecourse.exception.InvalidStateException;
import tn.esprit.spring.demandecourse.exception.ResourceNotFoundException;
import tn.esprit.spring.demandecourse.messaging.RideEventPublisher;
import tn.esprit.spring.demandecourse.model.DemandeCourse;
import tn.esprit.spring.demandecourse.model.StatutDemande;
import tn.esprit.spring.demandecourse.repository.DemandeCourseRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
public class DemandeCourseService {

    private final DemandeCourseRepository repository;
    private final RideEventPublisher eventPublisher;

    public DemandeCourseService(DemandeCourseRepository repository,
                                RideEventPublisher eventPublisher) {
        this.repository      = repository;
        this.eventPublisher  = eventPublisher;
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
        return changerStatut(id, nouveau, null, null);
    }

    /**
     * Change statut avec optionnellement l'ID du chauffeur (requis pour publier RIDE_MATCHED).
     */
    public DemandeCourse changerStatut(String id, StatutDemande nouveau,
                                       Long driverId, Long passengerId) {
        DemandeCourse d = trouver(id);
        if (!d.getStatut().peutPasserA(nouveau)) {
            throw new InvalidStateException("Transition interdite : " + d.getStatut() + " -> " + nouveau);
        }

        // Store driver/passenger IDs if provided
        if (driverId  != null) d.setIdChauffeur(driverId);
        if (passengerId != null) d.setIdPassager(String.valueOf(passengerId));

        d.setStatut(nouveau);
        DemandeCourse saved = repository.save(d);

        // Publish async event to chat-service via RabbitMQ
        Long driver    = d.getIdChauffeur();
        Long passenger = parsePassengerId(d.getIdPassager());

        if (driver != null && passenger != null) {
            switch (nouveau) {
                case ASSOCIEE -> eventPublisher.publishRideMatched(id, driver, passenger);
                case ANNULEE  -> eventPublisher.publishRideCancelled(id, driver, passenger);
                case TERMINEE -> eventPublisher.publishRideCompleted(id, driver, passenger);
                default -> { /* EN_ATTENTE, EN_COURS — no chat event */ }
            }
        }

        return saved;
    }

    private Long parsePassengerId(String idPassager) {
        if (idPassager == null) return null;
        try { return Long.parseLong(idPassager); } catch (NumberFormatException e) { return null; }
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
