package tn.esprit.spring.offretrajet.entities;

import jakarta.persistence.*;
import lombok.*;

@Embeddable
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class Preferences {
    private boolean climatisation;
    private boolean fumeurAutorise;
    private boolean animauxAutorises;

    @Enumerated(EnumType.STRING)
    private PreferenceGenre preferenceGenre = PreferenceGenre.TOUS;
}