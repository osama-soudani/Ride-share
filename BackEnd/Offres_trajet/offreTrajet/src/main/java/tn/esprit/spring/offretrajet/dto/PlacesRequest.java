package tn.esprit.spring.offretrajet.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;

/**
 * Payload for booking seats on an offer.
 * passengerId is required so chat-service can create a conversation
 * between that specific passenger and the driver via RabbitMQ.
 */
public record PlacesRequest(
        @Schema(description = "Nombre de places à réserver", example = "1")
        @Min(1) int nombre,

        @Schema(description = "ID du passager qui réserve (déclenche la création de la conversation chat)", example = "20")
        Long passengerId
) {}
