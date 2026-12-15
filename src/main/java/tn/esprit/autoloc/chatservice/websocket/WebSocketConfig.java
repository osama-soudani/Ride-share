package tn.esprit.autoloc.chatservice.websocket;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

/**
 * WebSocket / STOMP configuration.
 *
 * Connection flow:
 *   1. Client connects to WS endpoint: ws://localhost:8083/ws  (or /ws-sockjs for SockJS)
 *   2. Client subscribes to: /topic/conversation/{conversationId}
 *   3. Client sends messages to: /app/chat.send/{conversationId}
 *   4. Server broadcasts the saved message back to /topic/conversation/{conversationId}
 */
@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // Native WebSocket endpoint
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("*");

        // SockJS fallback for browsers that do not support raw WS
        registry.addEndpoint("/ws-sockjs")
                .setAllowedOriginPatterns("*")
                .withSockJS();
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        // Simple in-memory broker for /topic destinations
        registry.enableSimpleBroker("/topic");

        // Client sends to /app/... — routed to @MessageMapping methods
        registry.setApplicationDestinationPrefixes("/app");
    }
}
