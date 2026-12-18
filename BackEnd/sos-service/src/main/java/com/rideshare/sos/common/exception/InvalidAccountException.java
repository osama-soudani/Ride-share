package com.rideshare.sos.common.exception;

/** The given idCompte is not a Keycloak user with the MECANICIEN role (HTTP 400). */
public class InvalidAccountException extends RuntimeException {

    public InvalidAccountException(String message) {
        super(message);
    }
}
