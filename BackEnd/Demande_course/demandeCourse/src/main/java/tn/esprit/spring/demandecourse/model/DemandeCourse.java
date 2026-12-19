package tn.esprit.spring.demandecourse.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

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

    public Double getDepartLatitude() { return departLatitude; }
    public void setDepartLatitude(Double departLatitude) { this.departLatitude = departLatitude; }

    public Double getDepartLongitude() { return departLongitude; }
    public void setDepartLongitude(Double departLongitude) { this.departLongitude = departLongitude; }

    public String getDestinationAdresse() { return destinationAdresse; }
    public void setDestinationAdresse(String destinationAdresse) { this.destinationAdresse = destinationAdresse; }

    public Double getDestinationLatitude() { return destinationLatitude; }
    public void setDestinationLatitude(Double destinationLatitude) { this.destinationLatitude = destinationLatitude; }

    public Double getDestinationLongitude() { return destinationLongitude; }
    public void setDestinationLongitude(Double destinationLongitude) { this.destinationLongitude = destinationLongitude; }

    public StatutDemande getStatut() { return statut; }
    public void setStatut(StatutDemande statut) { this.statut = statut; }

    public Instant getDateCreation() { return dateCreation; }
    public void setDateCreation(Instant dateCreation) { this.dateCreation = dateCreation; }
}
