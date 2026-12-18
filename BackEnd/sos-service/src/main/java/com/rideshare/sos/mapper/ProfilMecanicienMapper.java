package com.rideshare.sos.mapper;

import com.rideshare.sos.common.geo.GeometryUtils;
import com.rideshare.sos.dto.request.ProfilMecanicienRequest;
import com.rideshare.sos.dto.response.ProfilMecanicienResponse;
import com.rideshare.sos.entity.MLocation;

import java.util.HashSet;

public final class ProfilMecanicienMapper {

    private ProfilMecanicienMapper() {
    }

    public static MLocation toEntity(ProfilMecanicienRequest r) {
        MLocation m = new MLocation();
        updateEntity(m, r);
        return m;
    }

    /** Full replacement (PUT semantics). */
    public static void updateEntity(MLocation m, ProfilMecanicienRequest r) {
        m.setIdCompte(r.idCompte());
        m.getSpecialites().clear();
        m.getSpecialites().addAll(new HashSet<>(r.specialites()));
        m.setPosition(GeometryUtils.toPoint(r.position()));
        m.setRayonInterventionKm(r.rayonInterventionKm());
        m.setDisponible(r.disponible());
        m.setStatut(r.statut());
        m.setNoteMoyenne(r.noteMoyenne());
    }

    public static ProfilMecanicienResponse toResponse(MLocation m) {
        return new ProfilMecanicienResponse(
                m.getId(), m.getIdCompte(),
                new HashSet<>(m.getSpecialites()),
                GeometryUtils.toDto(m.getPosition()),
                m.getRayonInterventionKm(), m.isDisponible(), m.getStatut(),
                m.getNoteMoyenne(), m.getDateCreation());
    }
}