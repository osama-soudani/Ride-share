package tn.esprit.spring.offretrajet.services;

import org.springframework.beans.factory.annotation.Value;
import tn.esprit.spring.offretrajet.dto.PrixSuggereResponse;
import java.math.BigDecimal;
import java.math.RoundingMode;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tn.esprit.spring.offretrajet.entities.*;
import tn.esprit.spring.offretrajet.repositories.OffreTrajetRepository;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OffreTrajetService {

    private final OffreTrajetRepository repo;

    @Value("${location.scope:GREATER_TUNIS}")
    private String locationScope;

    public OffreTrajet creer(String idChauffeur, OffreTrajet o) {
        validerPoint(o.getOrigine(), "origine");
        validerPoint(o.getDestination(), "destination");
        if (o.getPlacesDisponibles() < 1)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Au moins une place est requise");
        if (!o.getHoraireDepart().isAfter(LocalDateTime.now()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "L'horaire de départ doit être dans le futur");
        o.setId(null);
        o.setIdChauffeur(idChauffeur);
        o.setStatut(StatutOffre.OUVERTE);
        return repo.save(o);
    }

    public List<OffreTrajet> lister()                    { return repo.findAll(); }
    public List<OffreTrajet> actives()                   { return repo.findByStatut(StatutOffre.OUVERTE); }
    public List<OffreTrajet> parChauffeur(String idChauffeur) {
        return repo.findByIdChauffeurOrderByHoraireDepartAsc(idChauffeur);
    }

    public List<OffreTrajet> mesOffres(String idChauffeur) {
        return parChauffeur(idChauffeur);
    }

    public OffreTrajet trouver(Long id) {
        return repo.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Offre introuvable : " + id));
    }

    @Value("${offre.tarif-par-km:0.08}")
    private BigDecimal tarifParKm;

    public PrixSuggereResponse suggererPrix(double distanceKm) {
        BigDecimal brut = tarifParKm.multiply(BigDecimal.valueOf(distanceKm));
        return new PrixSuggereResponse(
                distanceKm,
                arrondiAuDemi(brut),
                arrondiAuDemi(brut.multiply(new BigDecimal("0.75"))),
                arrondiAuDemi(brut.multiply(new BigDecimal("1.25"))),
                "TND");
    }

    private BigDecimal arrondiAuDemi(BigDecimal v) {
        return v.multiply(BigDecimal.valueOf(2))
                .setScale(0, RoundingMode.HALF_UP)
                .divide(BigDecimal.valueOf(2), 1, RoundingMode.UNNECESSARY);
    }

    public OffreTrajet trouverPourChauffeur(Long id, String idChauffeur) {
        return repo.findByIdAndIdChauffeur(id, idChauffeur).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Offre introuvable : " + id));
    }

    public OffreTrajet modifier(Long id, String idChauffeur, OffreTrajet data) {
        OffreTrajet o = trouverPourChauffeur(id, idChauffeur);
        if (o.getStatut() != StatutOffre.OUVERTE)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Seule une offre ouverte peut être modifiée");
        validerPoint(data.getOrigine(), "origine");
        validerPoint(data.getDestination(), "destination");
        o.setIdVehicule(data.getIdVehicule());
        o.setOrigine(data.getOrigine());
        o.setDestination(data.getDestination());
        o.setPointRencontre(data.getPointRencontre());
        o.setHoraireDepart(data.getHoraireDepart());
        o.setPlacesDisponibles(data.getPlacesDisponibles());
        o.setPrixParPlace(data.getPrixParPlace());
        o.setPreferences(data.getPreferences());
        o.setDescription(data.getDescription());
        return repo.save(o);
    }

    private void validerPoint(GeoPoint point, String nom) {
        if (point == null || point.getLatitude() == null || point.getLongitude() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Les coordonnées GPS de la " + nom + " sont requises");
        }
        LocationScope scope = LocationScope.fromValue(locationScope);
        if (!LocationBoundary.contains(scope, point.getLatitude(), point.getLongitude())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La " + nom + " doit se situer dans la zone " + scope);
        }
    }

    public void supprimer(Long id, String idChauffeur) {
        repo.delete(trouverPourChauffeur(id, idChauffeur));
    }

    @Transactional
    public OffreTrajet reduirePlaces(Long id, String idChauffeur, int nombre) {
        OffreTrajet o = trouverPourChauffeur(id, idChauffeur);
        if (o.getStatut() != StatutOffre.OUVERTE || o.getPlacesDisponibles() < nombre)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Pas assez de places disponibles");
        o.setPlacesDisponibles(o.getPlacesDisponibles() - nombre);
        if (o.getPlacesDisponibles() == 0) o.setStatut(StatutOffre.COMPLETE);
        return repo.save(o);
    }

    @Transactional
    public OffreTrajet changerStatut(Long id, String idChauffeur, StatutOffre nouveau) {
        OffreTrajet o = trouverPourChauffeur(id, idChauffeur);
        if (!transitionValide(o.getStatut(), nouveau))
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Transition interdite : " + o.getStatut() + " -> " + nouveau);
        o.setStatut(nouveau);
        return repo.save(o);
    }

    private boolean transitionValide(StatutOffre actuel, StatutOffre nouveau) {
        return switch (actuel) {
            case OUVERTE  -> nouveau == StatutOffre.COMPLETE || nouveau == StatutOffre.EN_COURS || nouveau == StatutOffre.ANNULEE;
            case COMPLETE -> nouveau == StatutOffre.OUVERTE  || nouveau == StatutOffre.EN_COURS || nouveau == StatutOffre.ANNULEE;
            case EN_COURS -> nouveau == StatutOffre.TERMINEE;
            default       -> false;   // TERMINEE et ANNULEE sont définitifs
        };
    }
}