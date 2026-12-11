package tn.esprit.spring.demandecourse.dto;

import tn.esprit.spring.demandecourse.model.StatutDemande;
import jakarta.validation.constraints.NotNull;

public record StatutUpdateRequest(@NotNull(message = "statut est obligatoire") StatutDemande statut) {
}
