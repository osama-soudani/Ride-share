package tn.esprit.spring.offretrajet.mappers;

import tn.esprit.spring.offretrajet.dto.*;
import tn.esprit.spring.offretrajet.entities.*;

public final class OffreTrajetMapper {

    private OffreTrajetMapper() {}

    public static OffreTrajet toEntity(OffreTrajetRequest r) {
        OffreTrajet o = new OffreTrajet();
        o.setIdChauffeur(r.idChauffeur());
        o.setIdVehicule(r.idVehicule());
        o.setOrigine(toEntity(r.origine()));
        o.setDestination(toEntity(r.destination()));
        o.setPointRencontre(toEntity(r.pointRencontre()));
        o.setHoraireDepart(r.horaireDepart());
        o.setPlacesDisponibles(r.placesDisponibles());
        o.setPrixParPlace(r.prixParPlace());
        o.setReservationInstantanee(r.reservationInstantanee());
        o.setPreferences(toEntity(r.preferences()));
        o.setDescription(r.description());
        return o;
    }

    public static OffreTrajetResponse toResponse(OffreTrajet o) {
        return new OffreTrajetResponse(
                o.getId(), o.getIdChauffeur(), o.getIdVehicule(),
                toDto(o.getOrigine()), toDto(o.getDestination()), toDto(o.getPointRencontre()),
                o.getHoraireDepart(), o.getPlacesDisponibles(), o.getPrixParPlace(),
                o.getDistanceKm(), o.getPrixTotal(), o.getPlacesInitiales(),
                o.isReservationInstantanee(), toDto(o.getPreferences()),
                o.getDescription(), o.getStatut());
    }

    private static GeoPoint toEntity(GeoPointDto d) {
        return new GeoPoint(d.latitude(), d.longitude(), d.adresse(), d.ville(), d.delegation());
    }

    private static GeoPointDto toDto(GeoPoint g) {
        return new GeoPointDto(g.getLatitude(), g.getLongitude(), g.getAdresse(), g.getVille(), g.getDelegation());
    }

    private static PointRencontre toEntity(PointRencontreDto d) {
        return d == null ? null : new PointRencontre(d.latitude(), d.longitude(), d.adresse());
    }

    private static PointRencontreDto toDto(PointRencontre p) {
        return (p == null || p.getLatitude() == null) ? null
                : new PointRencontreDto(p.getLatitude(), p.getLongitude(), p.getAdresse());
    }

    private static Preferences toEntity(PreferencesDto d) {
        return new Preferences(d.climatisation(), d.fumeurAutorise(), d.animauxAutorises(), d.preferenceGenre());
    }

    private static PreferencesDto toDto(Preferences p) {
        return p == null ? new PreferencesDto(false, false, false, PreferenceGenre.TOUS)
                : new PreferencesDto(p.isClimatisation(), p.isFumeurAutorise(), p.isAnimauxAutorises(), p.getPreferenceGenre());
    }
}