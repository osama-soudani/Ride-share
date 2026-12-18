package tn.esprit.spring.demandecourse.dto;

import jakarta.validation.constraints.NotNull;
import tn.esprit.spring.demandecourse.model.StatutDemande;

/**
 * Payload for PATCH /{id}/statut.
 * driverId and passengerId are optional — required only when setting ASSOCIEE
 * so that chat-service can create the conversation via RabbitMQ.
 */
public record StatutUpdateRequest(
        @NotNull(message = "statut est obligatoire") StatutDemande statut,
        Long driverId,
        Long passengerId
) {}
