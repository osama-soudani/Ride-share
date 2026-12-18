package tn.esprit.spring.offretrajet.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Schema(description = "Données pour publier ou modifier une offre de trajet")
public record OffreTrajetRequest(

        @Schema(description = "Id numérique simple du chauffeur connecté", example = "1")
        @NotBlank String idChauffeur,

        @Schema(description = "Identifiant du véhicule (user-service), facultatif", example = "3")
        Long idVehicule,

        @NotNull @Valid GeoPointDto origine,

        @NotNull @Valid GeoPointDto destination,

        @Schema(description = "Point de rencontre au départ, facultatif")
        @Valid PointRencontreDto pointRencontre,

        @Schema(description = "Date et heure de départ, dans le futur", example = "2027-01-15T12:00:00")
        @NotNull @Future LocalDateTime horaireDepart,

        @Schema(description = "Nombre de places proposées (1 à 8)", example = "2")
        @Min(1) @Max(8) int placesDisponibles,

        @Schema(description = "Ignoré : le prix est calculé automatiquement par payment-service selon la distance (prixTotal en RC)", example = "14.0")
        @NotNull @DecimalMin(value = "0.0", inclusive = false) @DecimalMax("1000.0")
        @Digits(integer = 4, fraction = 2) BigDecimal prixParPlace,

        @Schema(description = "Les passagers sont confirmés automatiquement", example = "true")
        boolean reservationInstantanee,

        @NotNull @Valid PreferencesDto preferences,

        @Schema(description = "Informations pour les passagers", example = "Départ devant ESPRIT")
        @Size(max = 500) String description) {}