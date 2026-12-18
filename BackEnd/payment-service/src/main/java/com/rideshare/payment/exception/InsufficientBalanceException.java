package com.rideshare.payment.exception;

import java.math.BigDecimal;

/**
 * Levée lorsqu'un débit est demandé alors que le solde du chauffeur est insuffisant.
 * Traduite en HTTP 402 Payment Required.
 */
public class InsufficientBalanceException extends RuntimeException {
    public InsufficientBalanceException(String idChauffeur, BigDecimal soldeActuel, BigDecimal montantRequis) {
        super(String.format(
                "Solde insuffisant pour le chauffeur %s : solde actuel = %s RC, montant requis = %s RC",
                idChauffeur, soldeActuel, montantRequis
        ));
    }
}
