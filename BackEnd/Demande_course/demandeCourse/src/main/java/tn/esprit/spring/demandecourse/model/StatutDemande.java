package tn.esprit.spring.demandecourse.model;

import java.util.EnumSet;
import java.util.Set;

public enum StatutDemande {
    EN_ATTENTE, ASSOCIEE, EN_COURS, TERMINEE, ANNULEE;

    /** Transitions autorisées depuis ce statut. */
    public Set<StatutDemande> transitionsAutorisees() {
        return switch (this) {
            case EN_ATTENTE -> EnumSet.of(ASSOCIEE, ANNULEE);
            case ASSOCIEE   -> EnumSet.of(EN_ATTENTE, EN_COURS, ANNULEE);
            case EN_COURS   -> EnumSet.of(TERMINEE);
            case TERMINEE, ANNULEE -> EnumSet.noneOf(StatutDemande.class);
        };
    }

    public boolean peutPasserA(StatutDemande cible) {
        return transitionsAutorisees().contains(cible);
    }
}
