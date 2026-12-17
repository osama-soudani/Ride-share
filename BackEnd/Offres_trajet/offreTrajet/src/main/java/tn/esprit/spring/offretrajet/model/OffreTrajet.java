package tn.esprit.spring.offretrajet.model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "offre_trajet")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class OffreTrajet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "driver_id", nullable = false, length = 36)
    private String driverId;

    @Column(nullable = false, length = 200)
    private String villeDepart;

    @Column(nullable = false, length = 200)
    private String villeDestination;

    @Column(nullable = false)
    private BigDecimal prixAttendu;

    @Column(nullable = false)
    private Instant dateCreation;

    @Column(nullable = false)
    private Instant dateExpiration;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatutOffre statut;

    @Column(name = "course_ref_id", length = 36)
    private String courseRefId;

    public enum StatutOffre {
        ACTIVE, TERMINEE, ANNULEE
    }
}
