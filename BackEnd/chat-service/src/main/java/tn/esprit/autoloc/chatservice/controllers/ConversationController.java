package tn.esprit.autoloc.chatservice.controllers;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tn.esprit.autoloc.chatservice.Services.ConversationService;
import tn.esprit.autoloc.chatservice.Services.MessageService;
import tn.esprit.autoloc.chatservice.Entities.Conversation;
import tn.esprit.autoloc.chatservice.dto.ConversationRequest;
import tn.esprit.autoloc.chatservice.dto.ConversationResponse;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/conversations")
@CrossOrigin(origins = "*")   // Adjust to real frontend origin before production
public class ConversationController {

    private final ConversationService conversationService;
    private final MessageService messageService;

    public ConversationController(ConversationService conversationService,
                                  MessageService messageService) {
        this.conversationService = conversationService;
        this.messageService = messageService;
    }

    /** Maps an entity to its DTO, including a real message count (no lazy access). */
    private ConversationResponse toDto(Conversation c) {
        return ConversationResponse.from(c, messageService.countMessages(c.getId()));
    }

    /**
     * POST /api/conversations
     * Create a new conversation between driver and passenger for a ride.
     */
    @PostMapping
    public ResponseEntity<ConversationResponse> create(
            @Valid @RequestBody ConversationRequest request) {
        ConversationResponse response = toDto(
                conversationService.createConversation(request));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * GET /api/conversations/{id}
     * Retrieve a conversation by its ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<ConversationResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(toDto(conversationService.getConversationById(id)));
    }

    /**
     * GET /api/conversations/driver/{driverId}
     * All conversations where the given user is the driver.
     */
    @GetMapping("/driver/{driverId}")
    public ResponseEntity<List<ConversationResponse>> getByDriver(
            @PathVariable Long driverId) {
        List<ConversationResponse> list = conversationService
                .getDriverConversations(driverId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    /**
     * GET /api/conversations/passenger/{passengerId}
     * All conversations where the given user is the passenger.
     */
    @GetMapping("/passenger/{passengerId}")
    public ResponseEntity<List<ConversationResponse>> getByPassenger(
            @PathVariable Long passengerId) {
        List<ConversationResponse> list = conversationService
                .getPassengerConversations(passengerId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    /**
     * GET /api/conversations/ride/{rideId}
     * All conversations linked to a ride (one per passenger).
     */
    @GetMapping("/ride/{rideId}")
    public ResponseEntity<List<ConversationResponse>> getByRide(
            @PathVariable Long rideId) {
        List<ConversationResponse> list = conversationService
                .getConversationsByRide(rideId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    /**
     * DELETE /api/conversations/{id}?requesterId={userId}
     * Delete a conversation and all its messages.
     * Only the driver or passenger of that conversation may delete it.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id,
            @RequestParam Long requesterId) {
        conversationService.deleteConversation(id, requesterId);
        return ResponseEntity.noContent().build();
    }
}
