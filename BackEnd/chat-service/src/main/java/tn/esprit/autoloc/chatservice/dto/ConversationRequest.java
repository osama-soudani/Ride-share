package tn.esprit.autoloc.chatservice.dto;

import jakarta.validation.constraints.NotNull;

/**
 * Payload to create a new conversation.
 * rideId + passengerId must be unique (enforced at DB and service layer).
 */
public class ConversationRequest {

    @NotNull(message = "rideId is required")
    private Long rideId;

    @NotNull(message = "driverId is required")
    private Long driverId;

    @NotNull(message = "passengerId is required")
    private Long passengerId;

    public ConversationRequest() {}

    public ConversationRequest(Long rideId, Long driverId, Long passengerId) {
        this.rideId = rideId;
        this.driverId = driverId;
        this.passengerId = passengerId;
    }

    public Long getRideId() { return rideId; }
    public void setRideId(Long rideId) { this.rideId = rideId; }

    public Long getDriverId() { return driverId; }
    public void setDriverId(Long driverId) { this.driverId = driverId; }

    public Long getPassengerId() { return passengerId; }
    public void setPassengerId(Long passengerId) { this.passengerId = passengerId; }
}
