package tn.esprit.autoloc.chatservice.controllers;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tn.esprit.autoloc.chatservice.Services.ConversationService;
import tn.esprit.autoloc.chatservice.dto.ConversationRequest;
import tn.esprit.autoloc.chatservice.dto.ConversationResponse;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/conversations")
@CrossOrigin(origins = "*")   // Adjust to real frontend origin before production
public class ConversationController {

    private final ConversationService conversationService;

    public ConversationController(ConversationService conversationService) {
        this.conversationService = conversationService;
    }

    /**
     * POST /api/conversations
     * Create a new conversation between driver and passenger for a ride.
     */
    @PostMapping
    public ResponseEntity<ConversationResponse> create(
            @Valid @RequestBody ConversationRequest request) {
        ConversationResponse response = ConversationResponse.from(
                conversationService.createConversation(request));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * GET /api/conversations/{id}
     * Retrieve a conversation by its ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<ConversationResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(
                ConversationResponse.from(conversationService.getConversationById(id)));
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
                .map(ConversationResponse::from)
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
                .map(ConversationResponse::from)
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
                .map(ConversationResponse::from)
                .collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }
}
