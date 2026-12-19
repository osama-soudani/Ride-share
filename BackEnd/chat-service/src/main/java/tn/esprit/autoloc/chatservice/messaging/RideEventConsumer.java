package tn.esprit.autoloc.chatservice.messaging;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import tn.esprit.autoloc.chatservice.Entities.Conversation;
import tn.esprit.autoloc.chatservice.Services.ConversationService;
import tn.esprit.autoloc.chatservice.Services.MessageService;
import tn.esprit.autoloc.chatservice.dto.ConversationRequest;
import tn.esprit.autoloc.chatservice.dto.MessageResponse;
import tn.esprit.autoloc.chatservice.exception.ConversationAlreadyExistsException;

import java.util.List;

/**
 * Consumes ride/trajet lifecycle events from RabbitMQ and:
 *   - Automatically creates a conversation between driver and passenger (MATCHED / EN_COURS)
 *   - Pushes a system message via WebSocket to both participants
 *
 * Events handled:
 *   RIDE_MATCHED    → demandeCourse status changed to ASSOCIEE
 *   TRAJET_EN_COURS → offreTrajet status changed to EN_COURS
 *   RIDE_CANCELLED / TRAJET_ANNULE  → system message in existing conversation
 *   RIDE_COMPLETED / TRAJET_TERMINE → system message in existing conversation
 */
@Component
public class RideEventConsumer {

    private static final Logger log = LoggerFactory.getLogger(RideEventConsumer.class);

    private final ConversationService conversationService;
    private final MessageService      messageService;
    private final SimpMessagingTemplate ws;

    public RideEventConsumer(ConversationService conversationService,
                             MessageService messageService,
                             SimpMessagingTemplate ws) {
        this.conversationService = conversationService;
        this.messageService      = messageService;
        this.ws                  = ws;
    }

    @RabbitListener(queues = RabbitMQConfig.QUEUE)
    public void handleRideEvent(RideEventDto event) {
        log.info("[RabbitMQ] Received {} rideId={} driver={} passenger={}",
                event.getEventType(), event.getRideId(),
                event.getDriverId(), event.getPassengerId());

        try {
            switch (event.getEventType()) {

                case "RIDE_MATCHED", "TRAJET_EN_COURS" ->
                    handleMatchedEvent(event);

                case "RIDE_CANCELLED", "TRAJET_ANNULE",
                     "RIDE_COMPLETED", "TRAJET_TERMINE" ->
                    handleSystemMessageEvent(event);

                default ->
                    log.warn("[RabbitMQ] Unknown event type: {}", event.getEventType());
            }
        } catch (Exception ex) {
            log.error("[RabbitMQ] Error processing event {}: {}",
                    event.getEventType(), ex.getMessage(), ex);
        }
    }

    // ----------------------------------------------------------------
    // MATCHED / EN_COURS → create conversation + welcome message
    // ----------------------------------------------------------------
    private void handleMatchedEvent(RideEventDto event) {
        if (event.getDriverId() == null || event.getPassengerId() == null) {
            log.warn("[RabbitMQ] {} missing driverId or passengerId — skipping conversation creation",
                    event.getEventType());
            return;
        }

        // Parse rideId — MongoDB IDs are strings, SQL IDs are numbers stored as string
        Long rideId = parseRideId(event.getRideId());
        if (rideId == null) {
            log.warn("[RabbitMQ] Cannot parse rideId '{}' as Long", event.getRideId());
            return;
        }

        Conversation conv;
        try {
            ConversationRequest req = new ConversationRequest();
            req.setRideId(rideId);
            req.setDriverId(event.getDriverId());
            req.setPassengerId(event.getPassengerId());
            conv = conversationService.createConversation(req);
            log.info("[RabbitMQ] Conversation {} created for rideId={}", conv.getId(), rideId);
        } catch (ConversationAlreadyExistsException ex) {
            // Already exists — find it and just post the system message
            log.info("[RabbitMQ] Conversation already exists for rideId={}, posting system message", rideId);
            List<Conversation> convs = conversationService.getConversationsByRide(rideId);
            if (convs.isEmpty()) return;
            conv = convs.get(0);
        }

        String text = event.getSystemMessage() != null
                ? event.getSystemMessage()
                : "🚗 Course confirmée ! Vous pouvez maintenant communiquer.";
        broadcastSystemMessage(conv, text);
    }

    // ----------------------------------------------------------------
    // CANCELLED / COMPLETED → find conversations and post system message
    // ----------------------------------------------------------------
    private void handleSystemMessageEvent(RideEventDto event) {
        Long rideId = parseRideId(event.getRideId());
        if (rideId == null) return;

        List<Conversation> convs = conversationService.getConversationsByRide(rideId);
        if (convs.isEmpty()) {
            log.info("[RabbitMQ] No conversation found for rideId={} — nothing to notify", rideId);
            return;
        }

        String text = event.getSystemMessage() != null
                ? event.getSystemMessage()
                : defaultMessage(event.getEventType());

        convs.forEach(conv -> broadcastSystemMessage(conv, text));
    }

    // ----------------------------------------------------------------
    // Helpers
    // ----------------------------------------------------------------
    private void broadcastSystemMessage(Conversation conv, String text) {
        try {
            var saved = messageService.sendSystemMessage(conv.getId(), text);
            var response = MessageResponse.from(saved);
            ws.convertAndSend("/topic/conversation/" + conv.getId(), (Object) response);
            log.info("[RabbitMQ] System message broadcast to conversation {}", conv.getId());
        } catch (Exception ex) {
            log.error("[RabbitMQ] Failed to send system message to conversation {}: {}",
                    conv.getId(), ex.getMessage());
        }
    }

    private Long parseRideId(String rideId) {
        if (rideId == null) return null;
        try { return Long.parseLong(rideId); }
        catch (NumberFormatException e) {
            // MongoDB ObjectId — use hash as numeric proxy (best effort)
            return (long) Math.abs(rideId.hashCode());
        }
    }

    private String defaultMessage(String eventType) {
        return switch (eventType) {
            case "RIDE_CANCELLED", "TRAJET_ANNULE"   -> "❌ La course/trajet a été annulé(e).";
            case "RIDE_COMPLETED", "TRAJET_TERMINE"  -> "✅ Course/trajet terminé(e). Merci !";
            default -> "ℹ️ Mise à jour de votre course.";
        };
    }
}
