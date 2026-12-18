package tn.esprit.spring.offretrajet.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import tn.esprit.spring.offretrajet.entities.StatutOffre;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Schema(description = "Offre de trajet")
public record OffreTrajetResponse(
        Long id,
        String idChauffeur,
        Long idVehicule,
        GeoPointDto origine,
        GeoPointDto destination,
        PointRencontreDto pointRencontre,
        LocalDateTime horaireDepart,
        int placesDisponibles,
        BigDecimal prixParPlace,
        BigDecimal distanceKm,
        BigDecimal prixTotal,
        int placesInitiales,
        boolean reservationInstantanee,
        PreferencesDto preferences,
        String description,
        StatutOffre statut) {}