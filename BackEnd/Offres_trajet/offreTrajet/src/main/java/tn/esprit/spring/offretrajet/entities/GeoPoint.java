package tn.esprit.spring.offretrajet.entities;

import jakarta.persistence.Embeddable;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Embeddable
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class GeoPoint {
    @NotNull private Double latitude;
    @NotNull private Double longitude;
    private String adresse;
    private String ville;
    private String delegation;
}