package tn.esprit.spring.offretrajet.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record OffreResponse(

        Long id,

        String driverId,

        String villeDepart,

        String villeDestination,

        BigDecimal prixAttendu,

        Instant dateCreation,

        Instant dateExpiration,

        String statut,

        String courseRefId
) {
}
