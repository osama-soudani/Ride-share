package com.rideshare.payment.dto;

import java.math.BigDecimal;

/**
 * Réponse indiquant si un chauffeur peut voir les courses disponibles
 * (solde >= minimum requis).
 */
public record CanSeeRidesResponse(
        boolean allowed,
        BigDecimal currentBalance,
        BigDecimal minimumRequired
) {
}
