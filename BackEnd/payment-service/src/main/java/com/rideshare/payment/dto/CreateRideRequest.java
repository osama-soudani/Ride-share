package com.rideshare.payment.dto;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

/**
 * Requête envoyée par un autre microservice (ex. Demande_course, Offres_trajet)
 * lorsqu'un chauffeur crée une course. Prélève un frais forfaitaire de 50 RC.
 */
public record CreateRideRequest(

        @NotNull(message = "driverId est obligatoire")
        UUID driverId,

        @NotNull(message = "rideId est obligatoire")
        UUID rideId
) {
}
