package tn.esprit.autoloc.chatservice.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tn.esprit.autoloc.chatservice.Entities.Conversation;

import java.util.List;
import java.util.Optional;

@Repository
public interface ConversationRepository extends JpaRepository<Conversation, Long> {

    // Conversations of a driver
    List<Conversation> findByDriverId(Long driverId);

    // Conversations of a passenger
    List<Conversation> findByPassengerId(Long passengerId);

    // All conversations linked to a ride (one per passenger)
    List<Conversation> findByRideId(Long rideId);

    // Uniqueness check: one conversation per (ride, passenger) pair
    Optional<Conversation> findByRideIdAndPassengerId(Long rideId, Long passengerId);
}
