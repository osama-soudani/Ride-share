package com.rideshare.payment.dto;

import com.rideshare.payment.entity.TypeTransaction;

import java.math.BigDecimal;
import java.time.Instant;

public record TransactionResponse(
        String id,
        TypeTransaction type,
        BigDecimal montant,
        String courseId,
        Instant date
) {
}
