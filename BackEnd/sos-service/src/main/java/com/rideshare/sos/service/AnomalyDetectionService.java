package com.rideshare.sos.service;

import com.rideshare.sos.common.exception.ResourceNotFoundException;
import com.rideshare.sos.dto.response.FraudAnalysisResponse;
import com.rideshare.sos.entity.DemandeSOS;
import com.rideshare.sos.entity.Intervention;
import com.rideshare.sos.entity.enums.TypePanne;
import com.rideshare.sos.repository.DemandeSOSRepository;
import com.rideshare.sos.repository.InterventionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class AnomalyDetectionService {

    private static final double Z_SCORE_THRESHOLD = 2.5;
    private static final int MIN_REFERENCE_COUNT = 5;
    private static final double PREDICTION_DEVIATION_THRESHOLD = 0.30;

    private final InterventionRepository interventionRepository;
    private final DemandeSOSRepository demandeSOSRepository;

    public AnomalyDetectionService(
            InterventionRepository interventionRepository,
            DemandeSOSRepository demandeSOSRepository
    ) {
        this.interventionRepository = interventionRepository;
        this.demandeSOSRepository = demandeSOSRepository;
    }

    public FraudAnalysisResponse analyzeIntervention(
            Long interventionId,
            String idChauffeur
    ) {
        Intervention intervention = interventionRepository.findById(interventionId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Intervention", interventionId)
                );

        DemandeSOS demande = demandeSOSRepository.findById(
                intervention.getIdDemande()
        ).orElseThrow(() ->
                new ResourceNotFoundException(
                        "DemandeSOS",
                        intervention.getIdDemande()
                )
        );

        // Ownership check. This checks the supplied driver ID,
        // but it is not authentication by itself.
        if (idChauffeur == null ||
                !demande.getIdChauffeur().equals(idChauffeur)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not allowed to analyze this intervention."
            );
        }

        List<Intervention> peers = interventionRepository.findAll()
                .stream()
                .filter(other ->
                        !other.getId().equals(intervention.getId())
                )
                .filter(other -> {
                    Optional<DemandeSOS> otherDemande =
                            demandeSOSRepository.findById(other.getIdDemande());

                    return otherDemande.isPresent()
                            && otherDemande.get().getTypePanne()
                            == demande.getTypePanne();
                })
                .toList();

        return analyze(intervention, demande, peers);
    }

    public List<FraudAnalysisResponse> analyzeAll() {

        List<Intervention> interventions =
                interventionRepository.findAll();

        if (interventions.isEmpty()) {
            return Collections.emptyList();
        }

        List<Long> demandeIds = interventions.stream()
                .map(Intervention::getIdDemande)
                .filter(Objects::nonNull)
                .distinct()
                .toList();

        Map<Long, DemandeSOS> demandes =
                demandeSOSRepository.findAllById(demandeIds)
                        .stream()
                        .collect(Collectors.toMap(
                                DemandeSOS::getId,
                                demande -> demande
                        ));

        Map<TypePanne, List<Intervention>> grouped =
                new HashMap<>();

        for (Intervention intervention : interventions) {
            DemandeSOS demande = demandes.get(intervention.getIdDemande());

            if (demande != null && demande.getTypePanne() != null) {
                grouped.computeIfAbsent(
                        demande.getTypePanne(),
                        key -> new ArrayList<>()
                ).add(intervention);
            }
        }

        List<FraudAnalysisResponse> results = new ArrayList<>();

        for (Intervention intervention : interventions) {
            DemandeSOS demande = demandes.get(intervention.getIdDemande());

            if (demande == null) {
                continue;
            }

            List<Intervention> peers = grouped.getOrDefault(
                            demande.getTypePanne(),
                            Collections.emptyList()
                    ).stream()
                    .filter(other ->
                            !other.getId().equals(intervention.getId())
                    )
                    .toList();

            results.add(analyze(intervention, demande, peers));
        }

        return results;
    }

    private FraudAnalysisResponse analyze(
            Intervention intervention,
            DemandeSOS demande,
            List<Intervention> peers
    ) {
        List<String> reasons = new ArrayList<>();

        BigDecimal actualCost = intervention.getCoutFinal();

        BigDecimal estimatedCost = demande.getCoutEstime();

        BigDecimal costDifference = estimatedCost == null
                ? null
                : actualCost.subtract(estimatedCost)
                .setScale(2, RoundingMode.HALF_UP);

        Integer estimatedDuration = demande.getDureeEstimeeMinutes();

        int actualDuration = intervention.getDureeMinutes();

        Integer durationDifference = estimatedDuration == null
                ? null
                : actualDuration - estimatedDuration;

        // Compare actual cost against the original ML prediction.
        if (estimatedCost != null && estimatedCost.compareTo(BigDecimal.ZERO) > 0) {

            BigDecimal percentageDifference = actualCost
                    .subtract(estimatedCost)
                    .abs()
                    .divide(estimatedCost, 4, RoundingMode.HALF_UP);

            if (percentageDifference.doubleValue()
                    >= PREDICTION_DEVIATION_THRESHOLD) {

                reasons.add(
                        "Actual cost differs from the ML estimate by at least 30%."
                );
            }
        }

        // Compare actual duration against the original ML prediction.
        if (estimatedDuration != null && estimatedDuration > 0) {

            double percentageDifference =
                    Math.abs(actualDuration - estimatedDuration)
                            / (double) estimatedDuration;

            if (percentageDifference >= PREDICTION_DEVIATION_THRESHOLD) {
                reasons.add(
                        "Actual duration differs from the ML estimate by at least 30%."
                );
            }
        }

        Double costZScore = null;
        Double durationZScore = null;

        if (peers.size() >= MIN_REFERENCE_COUNT) {

            double[] costs = peers.stream()
                    .map(Intervention::getCoutFinal)
                    .filter(Objects::nonNull)
                    .mapToDouble(BigDecimal::doubleValue)
                    .toArray();

            double[] durations = peers.stream()
                    .map(Intervention::getDureeMinutes)
                    .filter(Objects::nonNull)
                    .mapToDouble(Integer::doubleValue)
                    .toArray();

            costZScore = calculateZScore(
                    actualCost.doubleValue(),
                    costs
            );

            durationZScore = calculateZScore(
                    actualDuration,
                    durations
            );

            if (costZScore != null &&
                    Math.abs(costZScore) >= Z_SCORE_THRESHOLD) {
                reasons.add(
                        "Actual cost is statistically unusual compared with similar interventions."
                );
            }

            if (durationZScore != null &&
                    Math.abs(durationZScore) >= Z_SCORE_THRESHOLD) {
                reasons.add(
                        "Actual duration is statistically unusual compared with similar interventions."
                );
            }
        }

        if (intervention.getDateDebut() != null &&
                intervention.getDateFin() != null &&
                intervention.getDateFin().isBefore(intervention.getDateDebut())) {
            reasons.add("Intervention end date is before start date.");
        }

        boolean predictionAvailable =
                estimatedCost != null && estimatedDuration != null;

        boolean historicalAvailable =
                costZScore != null || durationZScore != null;

        boolean anomalous = !reasons.isEmpty();

        String status;

        if (anomalous) {
            status = "SUSPICIOUS";
        } else if (predictionAvailable || historicalAvailable) {
            status = "NORMAL";
        } else {
            status = "INSUFFICIENT_DATA";
            reasons.add(
                    "There is not enough prediction or historical data to evaluate this intervention."
            );
        }

        return new FraudAnalysisResponse(
                intervention.getId(),
                demande.getId(),
                demande.getTypePanne(),
                estimatedCost,
                actualCost,
                costDifference,
                estimatedDuration,
                actualDuration,
                durationDifference,
                costZScore,
                durationZScore,
                peers.size(),
                status,
                anomalous,
                reasons
        );
    }

    private Double calculateZScore(
            double value,
            double[] referenceValues
    ) {
        if (referenceValues.length < MIN_REFERENCE_COUNT) {
            return null;
        }

        double mean = Arrays.stream(referenceValues)
                .average()
                .orElse(0);

        double variance = Arrays.stream(referenceValues)
                .map(v -> Math.pow(v - mean, 2))
                .average()
                .orElse(0);

        double standardDeviation = Math.sqrt(variance);

        if (standardDeviation == 0) {
            return null;
        }

        return (value - mean) / standardDeviation;
    }
}