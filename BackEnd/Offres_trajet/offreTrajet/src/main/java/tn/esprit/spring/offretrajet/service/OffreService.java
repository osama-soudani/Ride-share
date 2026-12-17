package tn.esprit.spring.offretrajet.service;

import tn.esprit.spring.offretrajet.dto.CreateOffreRequest;
import tn.esprit.spring.offretrajet.dto.FinishRideRequest;
import tn.esprit.spring.offretrajet.dto.OffreResponse;
import tn.esprit.spring.offretrajet.model.OffreTrajet;
import tn.esprit.spring.offretrajet.repository.OffreTrajetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OffreService {

    private final OffreTrajetRepository offreRepository;
    private final RestTemplate restTemplate;

    @Value("${payment.service.url:http://localhost:8085}")
    private String paymentServiceUrl;

    @Transactional(readOnly = true)
    public List<OffreResponse> listerOffres(String driverId) {
        return offreRepository.findByDriverIdOrderByDateCreationDesc(driverId)
                .stream().map(this::toResponse).toList();
    }

    @Transactional
    public OffreResponse creerOffre(CreateOffreRequest request) {
        // 1. Vérifier que le chauffeur a >= 100 RC pour voir les offres (déjà fait côté front)
        // 2. Prélever 50 RC pour publier l'offre
        BigDecimal fraisCreation = new BigDecimal("50");
        
        restTemplate.postForObject(
            paymentServiceUrl + "/api/payments/create-ride-fee",
            new CreateRideFeeRequest(request.driverId(), "offre_" + UUID.randomUUID()),
            Void.class
        );

        OffreTrajet offre = OffreTrajet.builder()
                .driverId(request.driverId())
                .villeDepart(request.villeDepart())
                .villeDestination(request.villeDestination())
                .prixAttendu(request.prixAttendu())
                .dateCreation(Instant.now())
                .dateExpiration(request.dateExpiration())
                .statut(OffreTrajet.StatutOffre.ACTIVE)
                .build();

        offre = offreRepository.save(offre);
        return toResponse(offre);
    }

    @Transactional
    public OffreResponse terminerRide(FinishRideRequest request) {
        OffreTrajet offre = offreRepository.findByIdAndDriverId(
            Long.parseLong(request.courseId()), request.driverId()
        ).orElseThrow(() -> new RuntimeException("Offre non trouvée"));

        // Prélever 10% de commission sur le montant gagné
        BigDecimal commission = request.montantGagne().multiply(new BigDecimal("0.10"))
                .setScale(2, java.math.RoundingMode.HALF_UP);

        restTemplate.postForObject(
            paymentServiceUrl + "/api/payments/commission",
            new CommissionRequestDto(request.driverId(), request.courseId(), request.montantGagne()),
            Void.class
        );

        offre.setStatut(OffreTrajet.StatutOffre.TERMINEE);
        offre.setCourseRefId(request.courseId());
        offre = offreRepository.save(offre);
        return toResponse(offre);
    }

    @Transactional(readOnly = true)
    public OffreResponse getOffre(Long id, String driverId) {
        OffreTrajet offre = offreRepository.findByIdAndDriverId(id, driverId)
                .orElseThrow(() -> new RuntimeException("Offre non trouvée"));
        return toResponse(offre);
    }

    private OffreResponse toResponse(OffreTrajet offre) {
        return new OffreResponse(
                offre.getId(),
                offre.getDriverId(),
                offre.getVilleDepart(),
                offre.getVilleDestination(),
                offre.getPrixAttendu(),
                offre.getDateCreation(),
                offre.getDateExpiration(),
                offre.getStatut().name(),
                offre.getCourseRefId()
        );
    }

    // --- DTOs internes pour les appels REST vers payment-service ---

    public record CreateRideFeeRequest(String driverId, String rideId) {}
    
    public record CommissionRequestDto(String driverId, String courseId, BigDecimal montantCourse) {}
}
