package tn.esprit.autoloc.chatservice.websocket;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import tn.esprit.autoloc.chatservice.Services.MessageService;
import tn.esprit.autoloc.chatservice.dto.MessageRequest;
import tn.esprit.autoloc.chatservice.dto.MessageResponse;
import tn.esprit.autoloc.chatservice.Entities.Message;

/**
 * Handles incoming STOMP messages and broadcasts them to conversation subscribers.
 *
 * Client sends to :  /app/chat.send/{conversationId}
 * Server pushes to : /topic/conversation/{conversationId}
 *
 * Every message is PERSISTED in MySQL before broadcasting, ensuring
 * real-time delivery and durable history are always in sync.
 */
@Controller
public class ChatWebSocketController {

    private static final Logger log = LoggerFactory.getLogger(ChatWebSocketController.class);

    private final MessageService messageService;
    private final SimpMessagingTemplate messagingTemplate;

    public ChatWebSocketController(MessageService messageService,
                                   SimpMessagingTemplate messagingTemplate) {
        this.messageService = messageService;
        this.messagingTemplate = messagingTemplate;
    }

    /**
     * Receives a STOMP message, persists it, then broadcasts the saved copy.
     *
     * @param conversationId path variable extracted from /app/chat.send/{conversationId}
     * @param request        the message payload (senderId + content)
     */
    @MessageMapping("/chat.send/{conversationId}")
    public void handleMessage(
            @DestinationVariable Long conversationId,
            @Payload MessageRequest request) {

        log.debug("WebSocket message received for conversation {}: sender={}",
                conversationId, request.getSenderId());

        try {
            // Validate content is not blank
            if (request.getContent() == null || request.getContent().isBlank()) {
                log.warn("Rejected empty message from sender {} in conversation {}",
                        request.getSenderId(), conversationId);
                return;
            }

            // Persist (also validates participant)
            Message saved = messageService.sendMessage(conversationId, request);
            MessageResponse response = MessageResponse.from(saved);

            // Broadcast to all subscribers of this conversation
            messagingTemplate.convertAndSend(
                    "/topic/conversation/" + conversationId, response);

            log.debug("Message {} broadcast to /topic/conversation/{}",
                    saved.getId(), conversationId);

        } catch (Exception ex) {
            // Send error to the sender's personal error channel
            log.error("Error processing WebSocket message: {}", ex.getMessage(), ex);
            messagingTemplate.convertAndSend(
                    "/topic/conversation/" + conversationId + "/error",
                    (Object) java.util.Map.of("error", ex.getMessage()));
        }
    }
}
