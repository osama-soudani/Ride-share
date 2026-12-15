package tn.esprit.spring.demandecourse.repository;

import tn.esprit.spring.demandecourse.model.DemandeCourse;
import tn.esprit.spring.demandecourse.model.StatutDemande;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface DemandeCourseRepository extends MongoRepository<DemandeCourse, String> {
    List<DemandeCourse> findByIdPassager(String idPassager);
    List<DemandeCourse> findByStatut(StatutDemande statut);
    List<DemandeCourse> findByIdPassagerAndStatut(String idPassager, StatutDemande statut);
}
