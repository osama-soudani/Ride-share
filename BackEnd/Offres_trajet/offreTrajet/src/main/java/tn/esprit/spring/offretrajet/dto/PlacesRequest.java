// PlacesRequest.java
package tn.esprit.spring.offretrajet.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;

public record PlacesRequest(
        @Schema(description = "Nombre de places à réserver", example = "1") @Min(1) int nombre) {}