package tn.esprit.autoloc.chatservice.messaging;

import java.io.Serializable;

/**
 * Event received from demandeCourse or offreTrajet via RabbitMQ.
 */
public class RideEventDto implements Serializable {

    private String eventType;
    private String rideId;
    private Long driverId;
    private Long passengerId;
    private String systemMessage;

    public RideEventDto() {}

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
