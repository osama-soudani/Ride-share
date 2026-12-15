package com.rideshare.sos.dto.response;

import com.rideshare.sos.entity.enums.TypePanne;

import java.math.BigDecimal;
import java.util.List;

public record FraudAnalysisResponse(
        Long interventionId,
        Long idDemande,
        TypePanne typePanne,

        BigDecimal estimatedCost,
        BigDecimal actualCost,
        BigDecimal costDifference,

        Integer estimatedDuration,
        Integer actualDuration,
        Integer durationDifference,

        Double costZScore,
        Double durationZScore,
        int referenceCount,

        String status,
        boolean anomalous,
        List<String> reasons
) {
}