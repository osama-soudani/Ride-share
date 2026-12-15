package com.rideshare.sos.controller;

import com.rideshare.sos.dto.response.EstimationResponse;
import com.rideshare.sos.service.MLService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ml")
public class MLController {

    private final MLService mlService;

    public MLController(MLService mlService) {
        this.mlService = mlService;
    }

    @PostMapping("/demandes/{idDemande}/estimer")
    public ResponseEntity<EstimationResponse> estimate(
            @PathVariable Long idDemande
    ) {
        MLService.PredictionResult result =
                mlService.predictAndSave(idDemande);

        return ResponseEntity.ok(
                new EstimationResponse(
                        result.idDemande(),
                        result.estimatedCost(),
                        result.estimatedDuration()
                )
        );
    }
}