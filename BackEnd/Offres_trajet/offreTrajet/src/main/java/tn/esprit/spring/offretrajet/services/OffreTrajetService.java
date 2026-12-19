package tn.esprit.spring.offretrajet.services;

import org.springframework.beans.factory.annotation.Value;
import tn.esprit.spring.offretrajet.dto.PrixSuggereResponse;
import tn.esprit.spring.offretrajet.messaging.RideEventPublisher;
import java.math.BigDecimal;
import java.math.RoundingMode;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;
import tn.esprit.spring.offretrajet.entities.*;
import tn.esprit.spring.offretrajet.repositories.OffreTrajetRepository;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OffreTrajetService {

    private final OffreTrajetRepository repo;
    private final RestTemplate restTemplate;
    private final RideEventPublisher eventPublisher;

    @Value("${payment.service.url:http://localhost:8085}")
    private String paymentServiceUrl;

    @Transactional
    public OffreTrajet creer(OffreTrajet o) {
        if (o.getPlacesDisponibles() < 1)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Au moins une place est requise");
        if (!o.getHoraireDepart().isAfter(LocalDateTime.now()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "L'horaire de départ doit être dans le futur");
        // Connection paiement : le chauffeur connecté doit avoir assez de RideCoins (payment décide des montants).
        if (!canSeeRides(o.getIdChauffeur()).allowed())
            throw new ResponseStatusException(HttpStatus.PAYMENT_REQUIRED,
                    "Solde RideCoins insuffisant pour publier une offre : rechargez votre compte.");
        // Prix automatique par payment-service selon la distance : prixTotal = prix du trajet complet (RC).
        // prixParPlace affiché = prixTotal / nombre de places initiales (prix par place si la voiture est pleine).
        BigDecimal distance = distanceKm(o);
        BigDecimal prixTotal = calculerPrix(distance).prixTotal();
        o.setDistanceKm(distance);
        o.setPrixTotal(prixTotal);
        o.setPlacesInitiales(o.getPlacesDisponibles());
        o.setPrixParPlace(prixTotal.divide(BigDecimal.valueOf(o.getPlacesDisponibles()), 0, java.math.RoundingMode.CEILING));
        o.setId(null);
        o.setStatut(StatutOffre.OUVERTE);
        OffreTrajet saved = repo.saveAndFlush(o);
        preleverFraisCreation(o.getIdChauffeur(), String.valueOf(saved.getId()));
        return saved;
    }

    // --- Appels synchrones vers payment-service (JWT du chauffeur transféré par RestTemplateConfig) ---

    private CanSeeRidesResponse canSeeRides(String driverId) {
        try {
            return restTemplate.getForObject(paymentServiceUrl + "/api/payments/balance/{driverId}/can-see-rides", CanSeeRidesResponse.class, driverId);
        } catch (RestClientResponseException e) { throw translate(e); }
    }

    private PriceQuoteResponse calculerPrix(BigDecimal distanceKm) {
        try {
            return restTemplate.postForObject(paymentServiceUrl + "/api/payments/price-quote", new PriceQuoteRequest(distanceKm), PriceQuoteResponse.class);
        } catch (RestClientResponseException e) { throw translate(e); }
    }

    /** Distance (km) entre origine et destination des points GPS de l'offre (formule de Haversine). */
    static BigDecimal distanceKm(OffreTrajet o) {
        double lat1 = Math.toRadians(o.getOrigine().getLatitude());
        double lat2 = Math.toRadians(o.getDestination().getLatitude());
        double dLat = lat2 - lat1;
        double dLon = Math.toRadians(o.getDestination().getLongitude() - o.getOrigine().getLongitude());
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double km = 6371.0 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return BigDecimal.valueOf(km).setScale(2, java.math.RoundingMode.HALF_UP);
    }

    private void preleverCommission(String driverId, String courseId, BigDecimal montantCourse) {
        try {
            restTemplate.postForObject(paymentServiceUrl + "/api/payments/commission", new CommissionRequest(driverId, courseId, montantCourse), Void.class);
        } catch (RestClientResponseException e) { throw translate(e); }
    }

    private void preleverFraisCreation(String driverId, String rideId) {
        try {
            restTemplate.postForObject(paymentServiceUrl + "/api/payments/create-ride-fee", new CreateRideFeeRequest(driverId, rideId), Void.class);
        } catch (RestClientResponseException e) { throw translate(e); }
    }

    private ResponseStatusException translate(RestClientResponseException e) {
        HttpStatusCode status = e.getStatusCode();
        String msg = e.getResponseBodyAsString();
        int i = msg.indexOf("\"message\"");
        if (i >= 0) {
            String rest = msg.substring(i + "\"message\"".length());
            int a = rest.indexOf('"'), b = rest.indexOf('"', a + 1);
            if (a >= 0 && b > a) msg = rest.substring(a + 1, b);
        }
        return new ResponseStatusException(status.isError() ? status : HttpStatus.BAD_GATEWAY, msg);
    }

    public record CanSeeRidesResponse(boolean allowed, BigDecimal currentBalance, BigDecimal minimumRequired) {}
    public record CreateRideFeeRequest(String driverId, String rideId) {}
    public record CommissionRequest(String driverId, String courseId, BigDecimal montantCourse) {}
    public record PriceQuoteRequest(BigDecimal distanceKm) {}
    public record PriceQuoteResponse(BigDecimal distanceKm, BigDecimal pricePerKm, BigDecimal prixTotal, String devise) {}

    public List<OffreTrajet> lister()                    { return repo.findAll(); }
    public List<OffreTrajet> actives()                   { return repo.findByStatut(StatutOffre.OUVERTE); }
    public List<OffreTrajet> parChauffeur(String idChauf)  { return repo.findByIdChauffeur(idChauf); }

    public OffreTrajet trouver(Long id) {
        return repo.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Offre introuvable : " + id));
    }

    @Value("${offre.tarif-par-km:0.08}")
    private BigDecimal tarifParKm;

    public PrixSuggereResponse suggererPrix(double distanceKm) {
        BigDecimal brut = tarifParKm.multiply(BigDecimal.valueOf(distanceKm));
        return new PrixSuggereResponse(
                distanceKm,
                arrondiAuDemi(brut),
                arrondiAuDemi(brut.multiply(new BigDecimal("0.75"))),
                arrondiAuDemi(brut.multiply(new BigDecimal("1.25"))),
                "TND");
    }

    private BigDecimal arrondiAuDemi(BigDecimal v) {
        return v.multiply(BigDecimal.valueOf(2))
                .setScale(0, RoundingMode.HALF_UP)
                .divide(BigDecimal.valueOf(2), 1, RoundingMode.UNNECESSARY);
    }

    public OffreTrajet modifier(Long id, OffreTrajet data) {
        OffreTrajet o = trouver(id);
        if (o.getStatut() != StatutOffre.OUVERTE)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Seule une offre ouverte peut être modifiée");
        o.setIdVehicule(data.getIdVehicule());
        o.setOrigine(data.getOrigine());
        o.setDestination(data.getDestination());
        o.setPointRencontre(data.getPointRencontre());
        o.setHoraireDepart(data.getHoraireDepart());
        // Prix recalculé par payment selon la nouvelle distance ; placesInitiales suit le delta.
        o.setPlacesInitiales(o.getPlacesInitiales() + (data.getPlacesDisponibles() - o.getPlacesDisponibles()));
        o.setPlacesDisponibles(data.getPlacesDisponibles());
        BigDecimal distance = distanceKm(o);
        BigDecimal prixTotal = calculerPrix(distance).prixTotal();
        o.setDistanceKm(distance);
        o.setPrixTotal(prixTotal);
        o.setPrixParPlace(prixTotal.divide(BigDecimal.valueOf(o.getPlacesInitiales()), 0, java.math.RoundingMode.CEILING));
        o.setReservationInstantanee(data.isReservationInstantanee());
        o.setPreferences(data.getPreferences());
        o.setDescription(data.getDescription());
        return repo.save(o);
    }

    public void supprimer(Long id) {
        repo.delete(trouver(id));
    }

    @Transactional
    public OffreTrajet reduirePlaces(Long id, int nombre, Long passengerId) {
        OffreTrajet o = trouver(id);
        if (o.getStatut() != StatutOffre.OUVERTE || o.getPlacesDisponibles() < nombre)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Pas assez de places disponibles");
        o.setPlacesDisponibles(o.getPlacesDisponibles() - nombre);
        if (o.getPlacesDisponibles() == 0) o.setStatut(StatutOffre.COMPLETE);
        OffreTrajet saved = repo.save(o);

        // A passenger just booked a seat — create their conversation with the driver
        if (passengerId != null) {
            eventPublisher.publishTrajetEnCours(id, o.getIdChauffeur(), passengerId);
        }

        return saved;
    }

    // Keep backward-compatible overload
    @Transactional
    public OffreTrajet reduirePlaces(Long id, int nombre) {
        return reduirePlaces(id, nombre, null);
    }

    @Transactional
    public OffreTrajet changerStatut(Long id, StatutOffre nouveau) {
        return changerStatut(id, nouveau, null);
    }

    @Transactional
    public OffreTrajet changerStatut(Long id, StatutOffre nouveau, BigDecimal montantCourse) {
        return changerStatutAvecPassager(id, nouveau, montantCourse, null);
    }

    /**
     * Change statut with optional passengerId — when a passenger joins the trajet,
     * pass their ID so chat-service can create the conversation via RabbitMQ.
     */
    @Transactional
    public OffreTrajet changerStatutAvecPassager(Long id, StatutOffre nouveau,
                                                  BigDecimal montantCourse, Long passengerId) {
        OffreTrajet o = trouver(id);
        if (!transitionValide(o.getStatut(), nouveau))
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Transition interdite : " + o.getStatut() + " -> " + nouveau);

        if (nouveau == StatutOffre.TERMINEE) {
            BigDecimal montant = montantCourse != null ? montantCourse : o.getPrixTotal();
            if (montant != null && montant.signum() > 0)
                preleverCommission(o.getIdChauffeur(), String.valueOf(id), montant);
        }

        o.setStatut(nouveau);
        OffreTrajet saved = repo.save(o);

        // Publish ANNULEE/TERMINEE system messages to all existing conversations for this trajet
        switch (nouveau) {
            case ANNULEE  -> eventPublisher.publishTrajetAnnule(id, o.getIdChauffeur(), null);
            case TERMINEE -> eventPublisher.publishTrajetTermine(id, o.getIdChauffeur(), null);
            default -> { /* EN_COURS, OUVERTE, COMPLETE — handled at booking time */ }
        }

        return saved;
    }

    private boolean transitionValide(StatutOffre actuel, StatutOffre nouveau) {
        return switch (actuel) {
            case OUVERTE  -> nouveau == StatutOffre.COMPLETE || nouveau == StatutOffre.EN_COURS || nouveau == StatutOffre.ANNULEE;
            case COMPLETE -> nouveau == StatutOffre.OUVERTE  || nouveau == StatutOffre.EN_COURS || nouveau == StatutOffre.ANNULEE;
            case EN_COURS -> nouveau == StatutOffre.TERMINEE;
            default       -> false;   // TERMINEE et ANNULEE sont définitifs
        };
    }
}