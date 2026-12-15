package com.rideshare.sos.dto.response;

import java.math.BigDecimal;

public record EstimationResponse(
        Long idDemande,
        BigDecimal estimatedCost,
        int estimatedDuration
) {
}