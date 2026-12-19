package tn.esprit.spring.demandecourse.messaging;

import java.io.Serializable;

/**
 * Event published to RabbitMQ exchange "ride.events".
 * Consumed by chat-service to auto-create conversations and send system messages.
 */
public class RideEventDto implements Serializable {

    /** RIDE_MATCHED | RIDE_CANCELLED | RIDE_COMPLETED | TRAJET_EN_COURS | TRAJET_TERMINEE | TRAJET_ANNULEE */
    private String eventType;

    /** Ride/offre ID (String for demandeCourse/MongoDB, converted to Long-compatible string). */
    private String rideId;

    private Long driverId;
    private Long passengerId;

    /** Optional system message to display in the conversation. */
    private String systemMessage;

    public RideEventDto() {}

    public RideEventDto(String eventType, String rideId, Long driverId, Long passengerId, String systemMessage) {
        this.eventType     = eventType;
        this.rideId        = rideId;
        this.driverId      = driverId;
        this.passengerId   = passengerId;
        this.systemMessage = systemMessage;
    }

    public String getEventType()     { return eventType; }
    public void setEventType(String e)   { this.eventType = e; }

    public String getRideId()        { return rideId; }
    public void setRideId(String r)      { this.rideId = r; }

    public Long getDriverId()        { return driverId; }
    public void setDriverId(Long d)      { this.driverId = d; }

    public Long getPassengerId()     { return passengerId; }
    public void setPassengerId(Long p)   { this.passengerId = p; }

    public String getSystemMessage() { return systemMessage; }
    public void setSystemMessage(String m) { this.systemMessage = m; }
}
