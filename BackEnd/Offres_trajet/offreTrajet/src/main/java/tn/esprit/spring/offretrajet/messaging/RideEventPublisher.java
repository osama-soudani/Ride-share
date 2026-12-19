package tn.esprit.spring.offretrajet.messaging;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

/**
 * Publishes offre-trajet lifecycle events to the "ride.events" RabbitMQ exchange.
 * chat-service consumes these to auto-create conversations and send system messages.
 *
 * Note: idChauffeur is a String (e.g. "1", "2") — parsed to Long for the DTO
 * since chat-service uses Long for driverId/passengerId.
 */
@Component
public class RideEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(RideEventPublisher.class);
    private final RabbitTemplate rabbitTemplate;

    public RideEventPublisher(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void publishTrajetEnCours(Long offreId, String driverId, Long passengerId) {
        RideEventDto event = new RideEventDto(
                "TRAJET_EN_COURS",
                String.valueOf(offreId),
                parseLong(driverId),
                passengerId,
                "🚗 Le trajet a commencé ! Vous pouvez communiquer ici.");
        send("ride.matched", event);
    }

    public void publishTrajetAnnule(Long offreId, String driverId, Long passengerId) {
        RideEventDto event = new RideEventDto(
                "TRAJET_ANNULE",
                String.valueOf(offreId),
                parseLong(driverId),
                passengerId,
                "❌ Le trajet a été annulé.");
        send("ride.cancelled", event);
    }

    public void publishTrajetTermine(Long offreId, String driverId, Long passengerId) {
        RideEventDto event = new RideEventDto(
                "TRAJET_TERMINE",
                String.valueOf(offreId),
                parseLong(driverId),
                passengerId,
                "✅ Trajet terminé. Merci d'utiliser RideShare !");
        send("ride.completed", event);
    }

    private void send(String routingKey, RideEventDto event) {
        try {
            rabbitTemplate.convertAndSend(RabbitMQConfig.EXCHANGE, routingKey, event);
            log.info("[RabbitMQ] Published {} offreId={} driver={} passenger={}",
                    event.getEventType(), event.getRideId(),
                    event.getDriverId(), event.getPassengerId());
        } catch (Exception ex) {
            log.error("[RabbitMQ] Failed to publish {}: {}", event.getEventType(), ex.getMessage());
        }
    }

    private Long parseLong(String value) {
        if (value == null) return null;
        try { return Long.parseLong(value.trim()); }
        catch (NumberFormatException e) { return null; }
    }
}
