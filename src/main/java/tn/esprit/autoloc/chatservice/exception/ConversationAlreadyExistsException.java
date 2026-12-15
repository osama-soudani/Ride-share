package tn.esprit.autoloc.chatservice.exception;

/** Thrown when trying to create a duplicate (rideId, passengerId) conversation. */
public class ConversationAlreadyExistsException extends RuntimeException {

    public ConversationAlreadyExistsException(String message) {
        super(message);
    }
}
