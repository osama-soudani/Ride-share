package tn.esprit.spring.demandecourse.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record DemandeCourseRequest(
        @NotBlank(message = "idPassager est obligatoire") String idPassager,

        String departAdresse,
        @NotNull(message = "departLatitude est obligatoire")
        @DecimalMin(value = "-90.0", message = "departLatitude doit être entre -90 et 90")
        @DecimalMax(value = "90.0", message = "departLatitude doit être entre -90 et 90")
        Double departLatitude,
        @NotNull(message = "departLongitude est obligatoire")
        @DecimalMin(value = "-180.0", message = "departLongitude doit être entre -180 et 180")
        @DecimalMax(value = "180.0", message = "departLongitude doit être entre -180 et 180")
        Double departLongitude,

        String destinationAdresse,
        @NotNull(message = "destinationLatitude est obligatoire")
        @DecimalMin(value = "-90.0", message = "destinationLatitude doit être entre -90 et 90")
        @DecimalMax(value = "90.0", message = "destinationLatitude doit être entre -90 et 90")
        Double destinationLatitude,
        @NotNull(message = "destinationLongitude est obligatoire")
        @DecimalMin(value = "-180.0", message = "destinationLongitude doit être entre -180 et 180")
        @DecimalMax(value = "180.0", message = "destinationLongitude doit être entre -180 et 180")
        Double destinationLongitude) {
}
