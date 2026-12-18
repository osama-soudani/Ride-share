package com.rideshare.payment.dto;

import java.math.BigDecimal;

/** Prix total du trajet calcule par payment-service : prixTotal = distanceKm x pricePerKm, arrondi au RC superieur. */
public record PriceQuoteResponse(
        BigDecimal distanceKm,
        BigDecimal pricePerKm,
        BigDecimal prixTotal,
        String devise
) {
}
