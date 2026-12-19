package tn.esprit.spring.offretrajet.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import tn.esprit.spring.offretrajet.entities.StatutOffre;

public record StatutRequest(
        @Schema(description = "Nouveau statut", example = "EN_COURS")
        @NotNull StatutOffre statut,

        @Schema(description = "Montant de la course en RideCoins (requis si TERMINEE)", example = "1000")
        @jakarta.validation.constraints.DecimalMin(value = "0.01")
        java.math.BigDecimal montantCourse,

        @Schema(description = "ID du passager (requis si EN_COURS pour créer la conversation chat)", example = "20")
        Long passengerId
) {}
