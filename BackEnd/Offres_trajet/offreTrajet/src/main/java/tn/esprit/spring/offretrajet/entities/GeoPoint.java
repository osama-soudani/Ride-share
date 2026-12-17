package tn.esprit.spring.offretrajet.entities;

import jakarta.persistence.Embeddable;
import lombok.*;

@Embeddable
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class GeoPoint {
    private Double latitude;
    private Double longitude;
    private String adresse;
    private String ville;
    private String delegation;
}