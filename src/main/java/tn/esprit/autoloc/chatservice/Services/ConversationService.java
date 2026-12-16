package tn.esprit.autoloc.chatservice.Services;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.esprit.autoloc.chatservice.Entities.Conversation;
import tn.esprit.autoloc.chatservice.Repository.ConversationRepository;
import tn.esprit.autoloc.chatservice.dto.ConversationRequest;
import tn.esprit.autoloc.chatservice.exception.ConversationAlreadyExistsException;
import tn.esprit.autoloc.chatservice.exception.ResourceNotFoundException;
import tn.esprit.autoloc.chatservice.exception.UnauthorizedParticipantException;

import java.util.List;

@Service
public class ConversationService {

    private final ConversationRepository conversationRepository;

    public ConversationService(ConversationRepository conversationRepository) {
        this.conversationRepository = conversationRepository;
    }

    /**
     * Create a conversation between the driver and one passenger of a ride.
     * A (rideId, passengerId) pair can only have a single conversation.
     */
    @Transactional
    public Conversation createConversation(ConversationRequest request) {

        conversationRepository
                .findByRideIdAndPassengerId(request.getRideId(), request.getPassengerId())
                .ifPresent(existing -> {
                    throw new ConversationAlreadyExistsException(
                            "A conversation already exists for ride "
                                    + request.getRideId() + " and passenger "
                                    + request.getPassengerId());
                });

        Conversation conversation = new Conversation();
        conversation.setRideId(request.getRideId());
        conversation.setDriverId(request.getDriverId());
        conversation.setPassengerId(request.getPassengerId());

        return conversationRepository.save(conversation);
    }

    // Get conversation by ID
    public Conversation getConversationById(Long id) {
        return conversationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Conversation " + id + " not found"));
    }

    // Conversations of a driver
    public List<Conversation> getDriverConversations(Long driverId) {
        return conversationRepository.findByDriverId(driverId);
    }

    // Conversations of a passenger
    public List<Conversation> getPassengerConversations(Long passengerId) {
        return conversationRepository.findByPassengerId(passengerId);
    }

    // All conversations linked to a ride (one per passenger)
    public List<Conversation> getConversationsByRide(Long rideId) {
        return conversationRepository.findByRideId(rideId);
    }

    /**
     * Delete a conversation and all its messages (cascade).
     * Only the driver or passenger of that conversation may delete it.
     */
    @Transactional
    public void deleteConversation(Long conversationId, Long requesterId) {

        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Conversation " + conversationId + " not found"));

        if (!requesterId.equals(conversation.getDriverId())
                && !requesterId.equals(conversation.getPassengerId())) {
            throw new UnauthorizedParticipantException(
                    "User " + requesterId + " is not a participant of conversation "
                            + conversationId);
        }

        conversationRepository.delete(conversation);
    }
}
