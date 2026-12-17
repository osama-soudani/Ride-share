package com.rideshare.payment.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

/**
 * Requête envoyée par un autre microservice (ex. Offres_trajet) à la clôture
 * d'une course, pour déclencher le prélèvement de la commission.
 */
public record CommissionRequest(

        @NotBlank(message = "driverId est obligatoire")
        String driverId,

        @NotBlank(message = "courseId est obligatoire")
        String courseId,

        @NotNull(message = "montantCourse est obligatoire")
        @jakarta.validation.constraints.DecimalMin(value = "0.01", message = "le montant de la course doit être strictement positif")
        BigDecimal montantCourse
) {
}
