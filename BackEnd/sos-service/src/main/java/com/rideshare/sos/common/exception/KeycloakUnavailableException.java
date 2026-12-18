package com.rideshare.sos.common.exception;

/** sos-service could not ask Keycloak whether an account exists (HTTP 503). */
public class KeycloakUnavailableException extends RuntimeException {

    public KeycloakUnavailableException(String message, Throwable cause) {
        super(message, cause);
    }
}
