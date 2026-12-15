package tn.esprit.spring.offretrajet.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import tn.esprit.spring.offretrajet.entities.PreferenceGenre;

@Schema(description = "Préférences de voyage")
public record PreferencesDto(
        @Schema(example = "true") boolean climatisation,
        @Schema(example = "false") boolean fumeurAutorise,
        @Schema(example = "false") boolean animauxAutorises,
        @Schema(description = "Obligatoire", example = "TOUS")
        @NotNull PreferenceGenre preferenceGenre) {}