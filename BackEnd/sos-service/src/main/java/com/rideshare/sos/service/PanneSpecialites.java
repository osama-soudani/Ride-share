package com.rideshare.sos.service;

import com.rideshare.sos.entity.enums.Specialite;
import com.rideshare.sos.entity.enums.TypePanne;

import java.util.List;

/** Which mechanic specialties can handle which breakdown type. GENERALISTE handles all. */
public final class PanneSpecialites {

    private PanneSpecialites() {
    }

    public static List<String> accepted(TypePanne type) {
        Specialite required = switch (type) {
            case MECANIQUE -> Specialite.MOTEUR;
            case BATTERIE -> Specialite.BATTERIE;
            case CREVAISON -> Specialite.PNEUS;
            case ACCIDENT -> Specialite.CARROSSERIE;
            case PANNE_SECHE, AUTRE -> Specialite.GENERALISTE;
        };
        return required == Specialite.GENERALISTE
                ? List.of(Specialite.GENERALISTE.name())
                : List.of(required.name(), Specialite.GENERALISTE.name());
    }
}