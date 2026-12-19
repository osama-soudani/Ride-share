package tn.esprit.autoloc.chatservice.dto;

import tn.esprit.autoloc.chatservice.Entities.Conversation;

import java.time.LocalDateTime;

/** Read-only view of a Conversation — never exposes the JPA entity directly. */
public class ConversationResponse {

    private Long id;
    private Long rideId;
    private Long driverId;
    private Long passengerId;
    private LocalDateTime createdAt;
    private int messageCount;

    public ConversationResponse() {}

    /**
     * Factory method: maps entity to DTO.
     * IMPORTANT: never reads Conversation.messages here - that lazy
     * collection is only usable inside an open transaction; reading it
     * from the controller layer throws LazyInitializationException.
     * The message count is supplied by a dedicated COUNT query instead.
     */
    public static ConversationResponse from(Conversation c, long messageCount) {
        ConversationResponse dto = new ConversationResponse();
        dto.id = c.getId();
        dto.rideId = c.getRideId();
        dto.driverId = c.getDriverId();
        dto.passengerId = c.getPassengerId();
        dto.createdAt = c.getCreatedAt();
        dto.messageCount = (int) messageCount;
        return dto;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getRideId() { return rideId; }
    public void setRideId(Long rideId) { this.rideId = rideId; }

    public Long getDriverId() { return driverId; }
    public void setDriverId(Long driverId) { this.driverId = driverId; }

    public Long getPassengerId() { return passengerId; }
    public void setPassengerId(Long passengerId) { this.passengerId = passengerId; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public int getMessageCount() { return messageCount; }
    public void setMessageCount(int messageCount) { this.messageCount = messageCount; }
}
