package tn.esprit.autoloc.chatservice.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tn.esprit.autoloc.chatservice.Entities.Conversation;

import java.util.List;
import java.util.Optional;

@Repository
public interface ConversationRepository extends JpaRepository<Conversation, Long> {

    /** All conversations for a given driver. */
    List<Conversation> findByDriverId(Long driverId);

    /** All conversations for a given passenger. */
    List<Conversation> findByPassengerId(Long passengerId);

    /**
     * All conversations for a ride (a ride may have multiple passengers,
     * so this returns a list, not a single Optional).
     */
    List<Conversation> findByRideId(Long rideId);

    /**
     * Duplicate-prevention check: a (rideId, passengerId) pair must be unique.
     * Used by ConversationService before creating a new conversation.
     */
    Optional<Conversation> findByRideIdAndPassengerId(Long rideId, Long passengerId);
}
