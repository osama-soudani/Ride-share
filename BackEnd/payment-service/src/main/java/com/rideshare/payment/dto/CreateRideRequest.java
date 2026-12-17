package com.rideshare.payment.dto;

import jakarta.validation.constraints.NotBlank;

import java.util.UUID;

/**
 * Requête envoyée par un autre microservice (ex. Offres_trajet) lorsqu'un
 * chauffeur crée une course. Prélève un frais forfaitaire de 50 RC.
 */
public record CreateRideRequest(

        @NotBlank(message = "driverId est obligatoire")
        String driverId,

        @NotBlank(message = "rideId est obligatoire")
        String rideId
) {
}
