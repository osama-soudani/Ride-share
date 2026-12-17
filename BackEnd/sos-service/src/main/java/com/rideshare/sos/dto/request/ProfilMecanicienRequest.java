package com.rideshare.sos.dto.request;

import com.rideshare.sos.dto.GeoPointDto;
import com.rideshare.sos.entity.enums.Specialite;
import com.rideshare.sos.entity.enums.StatutMecanicien;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.Set;

@Schema(description = "Data used to create or fully replace a mechanic profile")
public record ProfilMecanicienRequest(

        @Schema(description = "Keycloak user id of the mechanic (JWT sub)",
                example = "55555555-5555-4555-8555-555555555555")
        @NotBlank(message = "idCompte is required")
        @Size(max = 36, message = "idCompte must be at most 36 characters")
        String idCompte,

        @NotEmpty(message = "at least one specialite is required")
        Set<Specialite> specialites,

        @NotNull(message = "position is required")
        @Valid
        GeoPointDto position,

        @Schema(description = "Maximum intervention radius in km", example = "25")
        @NotNull(message = "rayonInterventionKm is required")
        @Positive(message = "rayonInterventionKm must be positive")
        Double rayonInterventionKm,

        @NotNull(message = "disponible is required")
        Boolean disponible,

        @NotNull(message = "statut is required")
        StatutMecanicien statut,

        @Schema(description = "Average rating (0 to 5), optional", example = "4.5")
        @DecimalMin(value = "0.0", message = "noteMoyenne must be >= 0")
        @DecimalMax(value = "5.0", message = "noteMoyenne must be <= 5")
        Double noteMoyenne
) {
}