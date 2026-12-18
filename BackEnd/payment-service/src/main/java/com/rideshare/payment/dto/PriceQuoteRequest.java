package com.rideshare.payment.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record PriceQuoteRequest(
        @NotNull(message = "distanceKm est obligatoire")
        @DecimalMin(value = "0.01", message = "distanceKm doit être positif")
        BigDecimal distanceKm
) {
}
