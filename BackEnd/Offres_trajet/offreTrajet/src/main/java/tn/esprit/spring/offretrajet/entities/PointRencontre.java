package tn.esprit.spring.offretrajet.entities;

import jakarta.persistence.Embeddable;
import lombok.*;

@Embeddable
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class PointRencontre {
    private Double latitude;
    private Double longitude;
    private String adresse;
}