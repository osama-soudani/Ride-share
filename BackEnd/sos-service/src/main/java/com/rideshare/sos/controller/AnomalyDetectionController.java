package com.rideshare.sos.controller;

import com.rideshare.sos.dto.response.FraudAnalysisResponse;
import com.rideshare.sos.service.AnomalyDetectionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/anomalies")
public class AnomalyDetectionController {

    private final AnomalyDetectionService anomalyDetectionService;

    public AnomalyDetectionController(
            AnomalyDetectionService anomalyDetectionService
    ) {
        this.anomalyDetectionService = anomalyDetectionService;
    }

    @GetMapping("/{id}")
    public ResponseEntity<FraudAnalysisResponse> analyzeIntervention(
            @PathVariable Long id,
            @RequestParam String idChauffeur
    ) {
        FraudAnalysisResponse result =
                anomalyDetectionService.analyzeIntervention(id, idChauffeur);

        return ResponseEntity.ok(result);
    }
}