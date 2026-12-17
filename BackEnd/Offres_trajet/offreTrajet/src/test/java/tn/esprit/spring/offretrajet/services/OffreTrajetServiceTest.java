package tn.esprit.spring.offretrajet.services;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import tn.esprit.spring.offretrajet.entities.GeoPoint;
import tn.esprit.spring.offretrajet.entities.OffreTrajet;
import tn.esprit.spring.offretrajet.repositories.OffreTrajetRepository;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class OffreTrajetServiceTest {

    private OffreTrajetRepository repository;
    private OffreTrajetService service;

    @BeforeEach
    void setUp() {
        repository = mock(OffreTrajetRepository.class);
        service = new OffreTrajetService(repository);
    }

    @Test
    void creerAssigneLeSujetDuChauffeurEtAccepteLesCoordonneesAbsentes() {
        OffreTrajet offre = new OffreTrajet();
        offre.setId(42L);
        offre.setOrigine(new GeoPoint(null, null, null, "Tunis", null));
        offre.setDestination(new GeoPoint(null, null, null, "Sousse", null));
        offre.setHoraireDepart(LocalDateTime.now().plusHours(1));
        offre.setPlacesDisponibles(2);
        when(repository.save(offre)).thenReturn(offre);

        OffreTrajet creee = service.creer("keycloak-subject", offre);

        assertNull(creee.getId());
        assertEquals("keycloak-subject", creee.getIdChauffeur());
        assertNull(creee.getOrigine().getLatitude());
        assertNull(creee.getDestination().getLongitude());
        verify(repository).save(offre);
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
}
