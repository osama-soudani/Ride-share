package tn.esprit.spring.offretrajet.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;

@Schema(description = "Lieu de départ ou d'arrivée")
public record GeoPointDto(
        @Schema(example = "36.8985")
        @NotNull @DecimalMin("-90.0") @DecimalMax("90.0") Double latitude,

        @Schema(example = "10.1890")
        @NotNull @DecimalMin("-180.0") @DecimalMax("180.0") Double longitude,

        @Schema(description = "Adresse ou lieu-dit", example = "Soukra")
        String adresse,

        @Schema(description = "Ville ou gouvernorat", example = "Ariana")
        @NotBlank String ville,

        @Schema(description = "Délégation", example = "Soukra")
        String delegation) {}