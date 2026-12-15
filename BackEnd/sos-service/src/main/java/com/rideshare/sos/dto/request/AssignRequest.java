package com.rideshare.sos.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Positive;

@Schema(description = "Optional. Leave idMecanicien empty to assign the closest candidate.")
public record AssignRequest(

        @Schema(description = "Mechanic to assign, or null for automatic choice", nullable = true)
        @Positive(message = "idMecanicien must be positive")
        Long idMecanicien
) {
}