package com.rideshare.payment.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record SoldeResponse(
        String driverId,
        BigDecimal montant,
        Instant dateMaj
) {
}
