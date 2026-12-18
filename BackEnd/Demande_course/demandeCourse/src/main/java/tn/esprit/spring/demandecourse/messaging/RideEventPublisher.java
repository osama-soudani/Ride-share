package tn.esprit.spring.demandecourse.messaging;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

/**
 * Publishes ride lifecycle events to the "ride.events" RabbitMQ exchange.
 * chat-service consumes these to automatically create conversations and
 * push system messages to participants.
 *
 * Routing keys used:
 *   ride.matched   → course ASSOCIEE  (chauffeur + passager identifiés)
 *   ride.cancelled → course ANNULEE
 *   ride.completed → course TERMINEE
 */
@Component
public class RideEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(RideEventPublisher.class);

    private final RabbitTemplate rabbitTemplate;

    public RideEventPublisher(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void publishRideMatched(String rideId, Long driverId, Long passengerId) {
        RideEventDto event = new RideEventDto(
                "RIDE_MATCHED", rideId, driverId, passengerId,
                "🚗 Votre course est confirmée ! Vous pouvez maintenant communiquer.");
        send("ride.matched", event);
    }

    public void publishRideCancelled(String rideId, Long driverId, Long passengerId) {
        RideEventDto event = new RideEventDto(
                "RIDE_CANCELLED", rideId, driverId, passengerId,
                "❌ La course a été annulée.");
        send("ride.cancelled", event);
    }

    public void publishRideCompleted(String rideId, Long driverId, Long passengerId) {
        RideEventDto event = new RideEventDto(
                "RIDE_COMPLETED", rideId, driverId, passengerId,
                "✅ Course terminée. Merci d'utiliser RideShare !");
        send("ride.completed", event);
    }

    private void send(String routingKey, RideEventDto event) {
        try {
            rabbitTemplate.convertAndSend(RabbitMQConfig.EXCHANGE, routingKey, event);
            log.info("[RabbitMQ] Published {} rideId={} driver={} passenger={}",
                    event.getEventType(), event.getRideId(),
                    event.getDriverId(), event.getPassengerId());
        } catch (Exception ex) {
            // Non-blocking: log and continue — chat is best-effort
            log.error("[RabbitMQ] Failed to publish {}: {}", event.getEventType(), ex.getMessage());
        }
    }
}
