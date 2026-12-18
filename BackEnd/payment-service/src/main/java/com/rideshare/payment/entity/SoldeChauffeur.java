package com.rideshare.payment.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * Représente le solde prépayé d'un chauffeur en RideCoins (1 TND = 100 RC).
 * Le chauffeur recharge ce solde manuellement ; la plateforme y prélève
 * les frais de création (50 RC) et la commission (10%) à la clôture de chaque course.
 */
@Entity
@Table(name = "solde_chauffeur", uniqueConstraints = @UniqueConstraint(columnNames = "id_chauffeur"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SoldeChauffeur {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    /**
     * Identifiant simple du chauffeur (ex. "driver-1" ou claim "sub" Keycloak).
     */
    @Column(name = "id_chauffeur", nullable = false, updatable = false, length = 64)
    private String idChauffeur;

    @Column(name = "montant", nullable = false, precision = 12, scale = 2)
    private BigDecimal montant;

    @Column(name = "date_maj", nullable = false)
    private Instant dateMaj;

    @Version
    private Long version;

    @OneToMany(mappedBy = "solde", cascade = CascadeType.REMOVE, orphanRemoval = true)
    private List<Transaction> transactions = new ArrayList<>();

    public static SoldeChauffeur nouveauSolde(String idChauffeur) {
        return SoldeChauffeur.builder()
                .idChauffeur(idChauffeur)
                .montant(BigDecimal.ZERO)
                .dateMaj(Instant.now())
                .build();
    }
}
