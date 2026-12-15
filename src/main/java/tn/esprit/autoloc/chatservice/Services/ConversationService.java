package tn.esprit.autoloc.chatservice.Services;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.esprit.autoloc.chatservice.Entities.Conversation;
import tn.esprit.autoloc.chatservice.Repository.ConversationRepository;
import tn.esprit.autoloc.chatservice.dto.ConversationRequest;
import tn.esprit.autoloc.chatservice.exception.ConversationAlreadyExistsException;
import tn.esprit.autoloc.chatservice.exception.ResourceNotFoundException;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class ConversationService {

    private final ConversationRepository conversationRepository;

    public ConversationService(ConversationRepository conversationRepository) {
        this.conversationRepository = conversationRepository;
    }

    /**
     * Create a conversation between a driver and passenger for a ride.
     * Uniqueness is enforced on (rideId, passengerId) — a ride may have
     * multiple passengers, so each passenger gets their own conversation
     * with the driver.
     */
    @Transactional
    public Conversation createConversation(ConversationRequest request) {
        conversationRepository
                .findByRideIdAndPassengerId(request.getRideId(), request.getPassengerId())
                .ifPresent(c -> {
                    throw new ConversationAlreadyExistsException(
                        "A conversation already exists for ride " + request.getRideId()
                        + " and passenger " + request.getPassengerId()
                        + " (id=" + c.getId() + ")");
                });

        Conversation conversation = new Conversation();
        conversation.setRideId(request.getRideId());
        conversation.setDriverId(request.getDriverId());
        conversation.setPassengerId(request.getPassengerId());

        return conversationRepository.save(conversation);
    }

    /** Retrieve a conversation by its ID, throws 404 if not found. */
    public Conversation getConversationById(Long id) {
        return conversationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Conversation not found with id: " + id));
    }

    /** All conversations in which the given user is the driver. */
    public List<Conversation> getDriverConversations(Long driverId) {
        return conversationRepository.findByDriverId(driverId);
    }

    /** All conversations in which the given user is the passenger. */
    public List<Conversation> getPassengerConversations(Long passengerId) {
        return conversationRepository.findByPassengerId(passengerId);
    }

    /**
     * All conversations linked to a ride.
     * Returns a list because one ride can have multiple passengers,
     * each with their own conversation.
     */
    public List<Conversation> getConversationsByRide(Long rideId) {
        return conversationRepository.findByRideId(rideId);
    }

    /** All conversations (admin/debug use). */
    public List<Conversation> getAllConversations() {
        return conversationRepository.findAll();
    }
}
