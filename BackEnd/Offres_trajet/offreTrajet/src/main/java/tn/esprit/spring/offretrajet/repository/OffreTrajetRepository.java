package tn.esprit.spring.offretrajet.repository;

import tn.esprit.spring.offretrajet.model.OffreTrajet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OffreTrajetRepository extends JpaRepository<OffreTrajet, Long> {

    List<OffreTrajet> findByDriverIdOrderByDateCreationDesc(String driverId);

    OffreTrajet findByIdAndDriverId(Long id, String driverId);
}
