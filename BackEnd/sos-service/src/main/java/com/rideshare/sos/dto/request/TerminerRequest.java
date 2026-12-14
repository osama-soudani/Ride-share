package com.rideshare.sos.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Schema(description = "Repair details recorded when the mechanic finishes the job")
public record TerminerRequest(

        @Schema(example = "Dead battery")
        @NotBlank(message = "diagnostic is required")
        @Size(max = 2000, message = "diagnostic must be at most 2000 characters")
        String diagnostic,

        @Schema(description = "Replaced parts (may be empty)", example = "[\"Battery 60Ah\"]")
        List<@NotBlank(message = "a part name cannot be blank") @Size(max = 100) String> piecesRemplacees,

        @Schema(example = "30")
        @NotNull(message = "dureeMinutes is required")
        @Positive(message = "dureeMinutes must be positive")
        Integer dureeMinutes,

        @Schema(example = "150.00")
        @NotNull(message = "coutFinal is required")
        @DecimalMin(value = "0.0", message = "coutFinal cannot be negative")
        @Digits(integer = 8, fraction = 2, message = "coutFinal: max 8 digits and 2 decimals")
        BigDecimal coutFinal,

        @Schema(example = "2026-11-28T11:00:00Z")
        @NotNull(message = "dateDebut is required")
        Instant dateDebut,

        @Schema(example = "2026-11-28T11:30:00Z")
        @NotNull(message = "dateFin is required")
        Instant dateFin
) {

    @Schema(hidden = true)
    @AssertTrue(message = "dateFin must not be before dateDebut")
    public boolean isDateRangeValid() {
        return dateDebut == null || dateFin == null || !dateFin.isBefore(dateDebut);
    }
}