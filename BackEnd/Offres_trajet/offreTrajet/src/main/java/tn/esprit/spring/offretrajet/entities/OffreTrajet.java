package tn.esprit.spring.offretrajet.entities;

import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "offre_trajet")
@Getter @Setter @NoArgsConstructor
public class OffreTrajet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    private Long idChauffeur;     // référence logique vers le Profil (user-service)

    private Long idVehicule;      // référence logique vers le véhicule (user-service), facultatif

    @Valid @NotNull
    @Embedded
    @AttributeOverrides({
            @AttributeOverride(name = "latitude",   column = @Column(name = "origine_latitude")),
            @AttributeOverride(name = "longitude",  column = @Column(name = "origine_longitude")),
            @AttributeOverride(name = "adresse",    column = @Column(name = "origine_adresse")),
            @AttributeOverride(name = "ville",      column = @Column(name = "origine_ville")),
            @AttributeOverride(name = "delegation", column = @Column(name = "origine_delegation"))
    })
    private GeoPoint origine;

    @Valid @NotNull
    @Embedded
    @AttributeOverrides({
            @AttributeOverride(name = "latitude",   column = @Column(name = "destination_latitude")),
            @AttributeOverride(name = "longitude",  column = @Column(name = "destination_longitude")),
            @AttributeOverride(name = "adresse",    column = @Column(name = "destination_adresse")),
            @AttributeOverride(name = "ville",      column = @Column(name = "destination_ville")),
            @AttributeOverride(name = "delegation", column = @Column(name = "destination_delegation"))
    })
    private GeoPoint destination;

    @Embedded
    @AttributeOverrides({
            @AttributeOverride(name = "latitude",  column = @Column(name = "rdv_latitude")),
            @AttributeOverride(name = "longitude", column = @Column(name = "rdv_longitude")),
            @AttributeOverride(name = "adresse",   column = @Column(name = "rdv_adresse"))
    })
    private PointRencontre pointRencontre;   // facultatif

    @NotNull
    private LocalDateTime horaireDepart;

    @Min(0)
    private int placesDisponibles;

    @NotNull
    @Column(precision = 8, scale = 2)
    private BigDecimal prixParPlace;

    private boolean reservationInstantanee;

    @Embedded
    private Preferences preferences = new Preferences();

    @Column(length = 500)
    private String description;

    @Enumerated(EnumType.STRING)
    private StatutOffre statut;
}