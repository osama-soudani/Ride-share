package tn.esprit.spring.offretrajet.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import tn.esprit.spring.offretrajet.entities.StatutOffre;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Schema(description = "Offre de trajet")
public record OffreTrajetResponse(
        Long id,
        Long idChauffeur,
        Long idVehicule,
        GeoPointDto origine,
        GeoPointDto destination,
        PointRencontreDto pointRencontre,
        LocalDateTime horaireDepart,
        int placesDisponibles,
        BigDecimal prixParPlace,
        boolean reservationInstantanee,
        PreferencesDto preferences,
        String description,
        StatutOffre statut) {}