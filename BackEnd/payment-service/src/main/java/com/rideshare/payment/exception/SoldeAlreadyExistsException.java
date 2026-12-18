package com.rideshare.payment.exception;

public class SoldeAlreadyExistsException extends RuntimeException {
    public SoldeAlreadyExistsException(String idChauffeur) {
        super("Un solde existe déjà pour le chauffeur : " + idChauffeur);
    }
}
