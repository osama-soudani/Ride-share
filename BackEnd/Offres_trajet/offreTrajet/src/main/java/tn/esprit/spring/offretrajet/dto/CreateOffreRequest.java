package tn.esprit.spring.offretrajet.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.time.Instant;

public record CreateOffreRequest(

        @NotBlank(message = "driverId est obligatoire")
        String driverId,

        @NotBlank(message = "villeDepart est obligatoire")
        String villeDepart,

        @NotBlank(message = "villeDestination est obligatoire")
        String villeDestination,

        @NotNull(message = "prixAttendu est obligatoire")
        @Positive(message = "le prix attendu doit être positif")
        BigDecimal prixAttendu,

        @NotNull(message = "dateExpiration est obligatoire")
        Instant dateExpiration
) {
}
