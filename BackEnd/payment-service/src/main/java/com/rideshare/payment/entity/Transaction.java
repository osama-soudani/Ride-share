package com.rideshare.payment.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/**
 * Trace une opération financière sur le solde d'un chauffeur :
 * RECHARGE, COMMISSION (10% fin de course) ou CREATE_RIDE (50 RC forfaitaire).
 */
@Entity
@Table(name = "transaction")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Transaction {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_solde", nullable = false)
    private SoldeChauffeur solde;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false, length = 20)
    private TypeTransaction type;

    @Column(name = "montant", nullable = false, precision = 12, scale = 2)
    private BigDecimal montant;

    /**
     * Référence à la course concernée (COMMISSION). Nul pour RECHARGE.
     */
    @Column(name = "id_course_ref", length = 64)
    private String idCourseRef;

    /**
     * Référence générique à l'offre créée (CREATE_RIDE).
     */
    @Column(name = "id_reference", length = 64)
    private String idReference;

    @Column(name = "date_transaction", nullable = false)
    private Instant date;
}
