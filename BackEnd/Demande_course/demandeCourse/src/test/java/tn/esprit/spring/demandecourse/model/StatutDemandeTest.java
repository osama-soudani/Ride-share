package tn.esprit.spring.demandecourse.model;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class StatutDemandeTest {

    @Test
    void enAttenteVersAssocieeOuAnnulee() {
        assertTrue(StatutDemande.EN_ATTENTE.peutPasserA(StatutDemande.ASSOCIEE));
        assertTrue(StatutDemande.EN_ATTENTE.peutPasserA(StatutDemande.ANNULEE));
        assertFalse(StatutDemande.EN_ATTENTE.peutPasserA(StatutDemande.TERMINEE));
    }

    @Test
    void statutsFinauxSontDefinitifs() {
        for (StatutDemande cible : StatutDemande.values()) {
            assertFalse(StatutDemande.TERMINEE.peutPasserA(cible));
            assertFalse(StatutDemande.ANNULEE.peutPasserA(cible));
        }
    }
}
