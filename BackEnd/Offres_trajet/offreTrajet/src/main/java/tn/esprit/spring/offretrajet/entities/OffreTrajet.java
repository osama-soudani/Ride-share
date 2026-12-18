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
    private String idChauffeur;   // simple numeric id of the chauffeur (e.g. "1"), used as payment driverId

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

    /** Prix indicatif par place à la publication = prixTotal / places initiales (RC, arrondi supérieur). */
    @NotNull
    @Column(precision = 12, scale = 2)
    private BigDecimal prixParPlace;

    /** Distance origine→destination calculée à la création (km). */
    @Column(precision = 8, scale = 2)
    private BigDecimal distanceKm;

    /** Prix total du trajet en RideCoins, calculé par payment-service selon la distance. */
    @Column(precision = 12, scale = 2)
    private BigDecimal prixTotal;

    /** Nombre de places à la création ; passagers effectifs = placesInitiales − placesDisponibles. */
    private int placesInitiales;

    private boolean reservationInstantanee;

    @Embedded
    private Preferences preferences = new Preferences();

    @Column(length = 500)
    private String description;

    @Enumerated(EnumType.STRING)
    private StatutOffre statut;
}