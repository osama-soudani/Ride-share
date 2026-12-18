package tn.esprit.spring.demandecourse.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.Instant;

@Document(collection = "demandes_course")
public class DemandeCourse {

    @Id
    private String id;

    /** Référence vers Profil (user-service). */
    @Indexed
    private String idPassager;

    /** Référence vers le chauffeur — renseigné lors du matching. */
    private Long idChauffeur;

    private GeoPoint depart;
    private GeoPoint destination;
    private BigDecimal prixPropose;

    @Indexed
    private StatutDemande statut;

    private Instant dateCreation;

    public DemandeCourse() {
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getIdPassager() { return idPassager; }
    public void setIdPassager(String idPassager) { this.idPassager = idPassager; }

    public Long getIdChauffeur() { return idChauffeur; }
    public void setIdChauffeur(Long idChauffeur) { this.idChauffeur = idChauffeur; }

    public GeoPoint getDepart() { return depart; }
    public void setDepart(GeoPoint depart) { this.depart = depart; }

    public GeoPoint getDestination() { return destination; }
    public void setDestination(GeoPoint destination) { this.destination = destination; }

    public BigDecimal getPrixPropose() { return prixPropose; }
    public void setPrixPropose(BigDecimal prixPropose) { this.prixPropose = prixPropose; }

    public StatutDemande getStatut() { return statut; }
    public void setStatut(StatutDemande statut) { this.statut = statut; }

    public Instant getDateCreation() { return dateCreation; }
    public void setDateCreation(Instant dateCreation) { this.dateCreation = dateCreation; }
}
