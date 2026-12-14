package com.rideshare.sos.dto.response;

import com.rideshare.sos.dto.GeoPointDto;
import com.rideshare.sos.entity.enums.Specialite;

import java.util.Set;

public record CandidatResponse(
        Long idMecanicien,
        String nom,
        String telephone,
        Set<Specialite> specialites,
        Double noteMoyenne,
        GeoPointDto position,
        double distanceKm
) {
}