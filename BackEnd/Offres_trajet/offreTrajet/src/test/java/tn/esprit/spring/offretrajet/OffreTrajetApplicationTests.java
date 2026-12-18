package tn.esprit.spring.offretrajet;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import tn.esprit.spring.offretrajet.entities.GeoPoint;
import tn.esprit.spring.offretrajet.entities.OffreTrajet;
import tn.esprit.spring.offretrajet.entities.Preferences;
import tn.esprit.spring.offretrajet.repositories.OffreTrajetRepository;
import tn.esprit.spring.offretrajet.services.OffreTrajetService;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:offre-default;DB_CLOSE_DELAY=-1")
@AutoConfigureMockMvc
class OffreTrajetApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private OffreTrajetService offreTrajetService;

    @Autowired
    private OffreTrajetRepository offreTrajetRepository;

    @Test
    void contextLoads() {
    }

    @Test
    void publicOfferListResponds() throws Exception {
        mockMvc.perform(get("/api/driver-offers"))
                .andExpect(status().isOk());
    }

    @Test
    void chauffeurOfferListRequiresAuthentication() throws Exception {
        mockMvc.perform(get("/api/driver-offers/mine"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void h2ConsoleIsAvailableWithoutJwt() throws Exception {
        mockMvc.perform(get("/h2-console"))
                .andExpect(result -> assertTrue(result.getResponse().getStatus() != HttpStatus.UNAUTHORIZED.value()))
                .andExpect(header().string("X-Frame-Options", "SAMEORIGIN"));
    }

    @Test
    void schemaContainsDescriptionAndDropsInstantReservation() {
        var columns = jdbcTemplate.queryForList(
                "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'OFFRE_TRAJET'",
                String.class);

        org.junit.jupiter.api.Assertions.assertTrue(columns.contains("DESCRIPTION"));
        org.junit.jupiter.api.Assertions.assertFalse(columns.contains("RESERVATION_INSTANTANEE"));
    }

    @Test
    @Transactional
    void createdOfferIsPersistedWithItsDescription() {
        OffreTrajet offer = new OffreTrajet();
        offer.setOrigine(new GeoPoint(36.8008, 10.1815, "Avenue Habib Bourguiba", "Tunis", null));
        offer.setDestination(new GeoPoint(36.8781, 10.3247, "La Marsa", "La Marsa", null));
        offer.setHoraireDepart(LocalDateTime.now().plusDays(1));
        offer.setPlacesDisponibles(1);
        offer.setPrixParPlace(new BigDecimal("12.50"));
        offer.setPreferences(new Preferences());
        offer.setDescription("Test de persistance");

        OffreTrajet created = offreTrajetService.creer("test-chauffeur", offer);
        OffreTrajet persisted = offreTrajetRepository.findById(created.getId()).orElseThrow();

        assertEquals("test-chauffeur", persisted.getIdChauffeur());
        assertEquals("Test de persistance", persisted.getDescription());
        assertTrue(offreTrajetService.mesOffres("test-chauffeur").stream()
                .anyMatch(offerFromList -> offerFromList.getId().equals(created.getId())));
    }
}
