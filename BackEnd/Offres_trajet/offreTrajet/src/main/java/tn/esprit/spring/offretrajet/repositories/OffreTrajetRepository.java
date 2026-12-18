package tn.esprit.spring.offretrajet.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import tn.esprit.spring.offretrajet.entities.OffreTrajet;
import tn.esprit.spring.offretrajet.entities.StatutOffre;
import java.util.List;

public interface OffreTrajetRepository extends JpaRepository<OffreTrajet, Long> {
    List<OffreTrajet> findByStatut(StatutOffre statut);
    List<OffreTrajet> findByIdChauffeur(String idChauffeur);
}