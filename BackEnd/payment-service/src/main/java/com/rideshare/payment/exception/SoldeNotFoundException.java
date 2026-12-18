package com.rideshare.payment.exception;

public class SoldeNotFoundException extends RuntimeException {
    public SoldeNotFoundException(String idChauffeur) {
        super("Aucun solde trouvé pour le chauffeur : " + idChauffeur);
    }
}
