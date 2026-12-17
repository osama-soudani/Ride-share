package com.rideshare.sos.controller;

import com.rideshare.sos.dto.response.FraudAnalysisResponse;
import com.rideshare.sos.service.AnomalyDetectionService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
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
            @AuthenticationPrincipal Jwt jwt
    ) {
        // The driver id comes from the validated token, never from the client.
        // The ownership check (403) stays in AnomalyDetectionService.
        FraudAnalysisResponse result =
                anomalyDetectionService.analyzeIntervention(id, jwt.getSubject());

        return ResponseEntity.ok(result);
    }
}