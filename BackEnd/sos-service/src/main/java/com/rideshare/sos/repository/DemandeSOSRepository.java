package com.rideshare.sos.repository;

import com.rideshare.sos.entity.DemandeSOS;
import com.rideshare.sos.entity.enums.StatutDemandeSOS;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface DemandeSOSRepository extends JpaRepository<DemandeSOS, Long> {

    List<DemandeSOS> findByIdChauffeur(String idChauffeur);

    boolean existsByIdMecanicienAndStatutNotIn(Long idMecanicien, Collection<StatutDemandeSOS> statuts);

    boolean existsByIdMecanicien(Long idMecanicien);

    /** Locks the request so assign, finish and cancel cannot run on it at the same time. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select d from DemandeSOS d where d.id = :id")
    Optional<DemandeSOS> findByIdForUpdate(@Param("id") Long id);
}