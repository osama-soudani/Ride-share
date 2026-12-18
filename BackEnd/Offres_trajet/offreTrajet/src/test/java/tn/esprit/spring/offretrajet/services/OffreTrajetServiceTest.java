package tn.esprit.spring.offretrajet.services;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;
import tn.esprit.spring.offretrajet.entities.GeoPoint;
import tn.esprit.spring.offretrajet.entities.OffreTrajet;
import tn.esprit.spring.offretrajet.entities.StatutOffre;
import tn.esprit.spring.offretrajet.repositories.OffreTrajetRepository;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class OffreTrajetServiceTest {

    private OffreTrajetRepository repository;
    private OffreTrajetService service;

    @BeforeEach
    void setUp() {
        repository = mock(OffreTrajetRepository.class);
        service = new OffreTrajetService(repository);
        ReflectionTestUtils.setField(service, "locationScope", "TUNIS_GOVERNORATE");
    }

    @Test
    void creerAssigneLeSujetDuChauffeurEtAccepteLesCoordonneesTunisiennes() {
        OffreTrajet offre = new OffreTrajet();
        offre.setId(42L);
        offre.setOrigine(new GeoPoint(36.8008, 10.1815, "Avenue Habib Bourguiba", "Tunis", null));
        offre.setDestination(new GeoPoint(36.8781, 10.3247, "La Marsa", "La Marsa", null));
        offre.setHoraireDepart(LocalDateTime.now().plusHours(1));
        offre.setPlacesDisponibles(2);
        when(repository.save(offre)).thenReturn(offre);

        OffreTrajet creee = service.creer("keycloak-subject", offre);

        assertNull(creee.getId());
        assertEquals("keycloak-subject", creee.getIdChauffeur());
        assertEquals(36.8008, creee.getOrigine().getLatitude());
        assertEquals(10.3247, creee.getDestination().getLongitude());
        verify(repository).save(offre);
    }

    @Test
    void creerRefuseUneCoordonneeHorsDuGouvernoratTunis() {
        OffreTrajet offre = new OffreTrajet();
        offre.setOrigine(new GeoPoint(36.8625, 10.1956, "Ariana", "Ariana", null));
        offre.setDestination(new GeoPoint(36.8008, 10.1815, "Tunis", "Tunis", null));
        offre.setHoraireDepart(LocalDateTime.now().plusHours(1));
        offre.setPlacesDisponibles(2);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.creer("keycloak-subject", offre));

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
        verify(repository, never()).save(offre);
    }

    @Test
    void modifierConserveUneOffreOuverteAvecDesCoordonneesValides() {
        OffreTrajet existing = new OffreTrajet();
        existing.setId(7L);
        existing.setIdChauffeur("keycloak-subject");
        existing.setStatut(StatutOffre.OUVERTE);
        when(repository.findByIdAndIdChauffeur(7L, "keycloak-subject"))
                .thenReturn(Optional.of(existing));
        when(repository.save(existing)).thenReturn(existing);

        OffreTrajet data = new OffreTrajet();
        data.setOrigine(new GeoPoint(36.8008, 10.1815, "Tunis", "Tunis", null));
        data.setDestination(new GeoPoint(36.8781, 10.3247, "La Marsa", "La Marsa", null));
        data.setHoraireDepart(LocalDateTime.now().plusHours(2));
        data.setPlacesDisponibles(3);

        OffreTrajet modified = service.modifier(7L, "keycloak-subject", data);

        assertEquals(36.8008, modified.getOrigine().getLatitude());
        assertEquals(10.3247, modified.getDestination().getLongitude());
        verify(repository).save(existing);
    }

    @Test
    void trouverPourChauffeurNeRetournePasUneOffreAppartenantAUnAutreChauffeur() {
        when(repository.findByIdAndIdChauffeur(7L, "autre-chauffeur")).thenReturn(Optional.empty());

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.trouverPourChauffeur(7L, "autre-chauffeur"));

        assertEquals(HttpStatus.NOT_FOUND, exception.getStatusCode());
        verify(repository).findByIdAndIdChauffeur(7L, "autre-chauffeur");
    }

    @Test
    void uneOffreOuvertePeutPasserManuellementAComplete() {
        OffreTrajet offre = offreAvecStatut(StatutOffre.OUVERTE, 1);
        when(repository.findByIdAndIdChauffeur(7L, "keycloak-subject"))
                .thenReturn(Optional.of(offre));
        when(repository.save(offre)).thenReturn(offre);

        OffreTrajet complete = service.changerStatut(
                7L, "keycloak-subject", StatutOffre.COMPLETE);

        assertEquals(StatutOffre.COMPLETE, complete.getStatut());
        assertEquals(1, complete.getPlacesDisponibles());
        verify(repository).save(offre);
    }

    @Test
    void uneOffreCompletePeutPasserEnCoursPuisTerminee() {
        OffreTrajet offre = offreAvecStatut(StatutOffre.COMPLETE, 0);
        when(repository.findByIdAndIdChauffeur(7L, "keycloak-subject"))
                .thenReturn(Optional.of(offre));
        when(repository.save(offre)).thenReturn(offre);

        OffreTrajet enCours = service.changerStatut(7L, "keycloak-subject", StatutOffre.EN_COURS);
        StatutOffre statutEnCours = enCours.getStatut();
        OffreTrajet terminee = service.changerStatut(7L, "keycloak-subject", StatutOffre.TERMINEE);

        assertEquals(StatutOffre.TERMINEE, terminee.getStatut());
        assertEquals(StatutOffre.EN_COURS, statutEnCours);
        verify(repository, times(2)).save(offre);
    }

    @Test
    void uneOffreEnCoursPeutEtreAnnulee() {
        OffreTrajet offre = offreAvecStatut(StatutOffre.EN_COURS, 0);
        when(repository.findByIdAndIdChauffeur(7L, "keycloak-subject"))
                .thenReturn(Optional.of(offre));
        when(repository.save(offre)).thenReturn(offre);

        OffreTrajet annulee = service.changerStatut(7L, "keycloak-subject", StatutOffre.ANNULEE);

        assertEquals(StatutOffre.ANNULEE, annulee.getStatut());
    }

    @Test
    void uneOffreOuverteNePeutPasPasserDirectementEnCours() {
        OffreTrajet offre = offreAvecStatut(StatutOffre.OUVERTE, 0);
        when(repository.findByIdAndIdChauffeur(7L, "keycloak-subject"))
                .thenReturn(Optional.of(offre));

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.changerStatut(7L, "keycloak-subject", StatutOffre.EN_COURS));

        assertEquals(HttpStatus.CONFLICT, exception.getStatusCode());
        verify(repository, never()).save(offre);
    }

    @Test
    void reduireLesPlacesPasseUneOffreACompleteQuandToutesLesPlacesSontReservees() {
        OffreTrajet offre = offreAvecStatut(StatutOffre.OUVERTE, 1);
        when(repository.findByIdAndIdChauffeur(7L, "keycloak-subject"))
                .thenReturn(Optional.of(offre));
        when(repository.save(offre)).thenReturn(offre);

        OffreTrajet complete = service.reduirePlaces(7L, "keycloak-subject", 1);

        assertEquals(0, complete.getPlacesDisponibles());
        assertEquals(StatutOffre.COMPLETE, complete.getStatut());
    }

    private OffreTrajet offreAvecStatut(StatutOffre statut, int places) {
        OffreTrajet offre = new OffreTrajet();
        offre.setId(7L);
        offre.setIdChauffeur("keycloak-subject");
        offre.setStatut(statut);
        offre.setPlacesDisponibles(places);
        return offre;
    }
}
