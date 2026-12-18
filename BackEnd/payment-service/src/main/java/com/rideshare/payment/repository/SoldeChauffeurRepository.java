package com.rideshare.payment.repository;

import com.rideshare.payment.entity.SoldeChauffeur;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface SoldeChauffeurRepository extends JpaRepository<SoldeChauffeur, UUID> {

    Optional<SoldeChauffeur> findByIdChauffeur(String idChauffeur);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from SoldeChauffeur s where s.idChauffeur = :idChauffeur")
    Optional<SoldeChauffeur> findByIdChauffeurForUpdate(@Param("idChauffeur") String idChauffeur);
}
