package tn.esprit.spring.offretrajet.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;

@Schema(description = "Point de rencontre au départ")
public record PointRencontreDto(
        @Schema(example = "36.8625")
        @NotNull @DecimalMin("-90.0") @DecimalMax("90.0") Double latitude,

        @Schema(example = "10.1944")
        @NotNull @DecimalMin("-180.0") @DecimalMax("180.0") Double longitude,

        @Schema(example = "ESPRIT")
        @NotBlank String adresse) {}