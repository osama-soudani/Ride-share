// StatutRequest.java
package tn.esprit.spring.offretrajet.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import tn.esprit.spring.offretrajet.entities.StatutOffre;

public record StatutRequest(
        @Schema(description = "Nouveau statut", example = "EN_COURS") @NotNull StatutOffre statut) {}