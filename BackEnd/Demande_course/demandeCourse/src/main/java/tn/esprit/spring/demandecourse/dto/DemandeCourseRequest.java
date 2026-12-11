package tn.esprit.spring.demandecourse.dto;

import tn.esprit.spring.demandecourse.model.GeoPoint;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record DemandeCourseRequest(
        @NotBlank(message = "idPassager est obligatoire") String idPassager,
        @NotNull(message = "depart est obligatoire") @Valid GeoPoint depart,
        @NotNull(message = "destination est obligatoire") @Valid GeoPoint destination,
        @NotNull(message = "prixPropose est obligatoire")
        @DecimalMin(value = "0.0", inclusive = false, message = "prixPropose doit être > 0")
        BigDecimal prixPropose) {
}
