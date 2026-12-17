package tn.esprit.spring.offretrajet.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record FinishRideRequest(

        @NotBlank(message = "driverId est obligatoire")
        String driverId,

        @NotBlank(message = "courseId est obligatoire")
        String courseId,

        @NotNull(message = "montantGagne est obligatoire")
        @jakarta.validation.constraints.DecimalMin(value = "0.01", message = "le montant gagné doit être strictement positif")
        BigDecimal montantGagne
) {
}
