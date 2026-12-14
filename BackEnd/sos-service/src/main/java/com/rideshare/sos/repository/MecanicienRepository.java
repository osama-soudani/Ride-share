package com.rideshare.sos.repository;

import com.rideshare.sos.entity.Mecanicien;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface MecanicienRepository extends JpaRepository<Mecanicien, Long> {

    /**
     * Mechanics who are ACTIF, available, have one of the accepted specialties and are within
     * their own intervention radius of the breakdown. Distances are real meters (geography).
     */
    @Query(nativeQuery = true, value = """
            SELECT m.id AS "id",
                   ST_Distance(CAST(m.position AS geography), CAST(d.position AS geography)) / 1000.0 AS "distanceKm"
            FROM mecanicien m, demande_sos d
            WHERE d.id = :demandeId
              AND m.statut = 'ACTIF'
              AND m.disponible = true
              AND m.id IN (SELECT s.mecanicien_id FROM mecanicien_specialites s
                           WHERE s.specialite IN (:specialites))
              AND ST_DWithin(CAST(m.position AS geography), CAST(d.position AS geography),
                             m.rayon_intervention_km * 1000)
            ORDER BY ST_Distance(CAST(m.position AS geography), CAST(d.position AS geography))
            """)
    List<CandidatProjection> findCandidats(@Param("demandeId") Long demandeId,
                                           @Param("specialites") Collection<String> specialites);

    /** Locks the row so two simultaneous assignments cannot take the same mechanic. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select m from Mecanicien m where m.id = :id")
    Optional<Mecanicien> findByIdForUpdate(@Param("id") Long id);
}