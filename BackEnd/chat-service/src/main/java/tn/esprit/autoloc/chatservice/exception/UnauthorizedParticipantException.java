package tn.esprit.autoloc.chatservice.exception;

/** Thrown when a user tries to access a conversation they do not belong to. */
public class UnauthorizedParticipantException extends RuntimeException {

    public UnauthorizedParticipantException(String message) {
        super(message);
    }
}
