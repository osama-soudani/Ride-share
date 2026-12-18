package tn.esprit.spring.offretrajet;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:offre-dev;DB_CLOSE_DELAY=-1")
@AutoConfigureMockMvc
@ActiveProfiles("dev")
@Transactional
class OffreTrajetDevProfileTests {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void unauthenticatedDriverCanCreateOfferInLocalDevProfile() throws Exception {
        mockMvc.perform(post("/api/driver-offers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "idVehicule": null,
                                  "origine": {"latitude": 36.8008, "longitude": 10.1815, "adresse": "Avenue Habib Bourguiba", "ville": "Tunis", "delegation": null},
                                  "destination": {"latitude": 36.8781, "longitude": 10.3247, "adresse": "La Marsa", "ville": "La Marsa", "delegation": null},
                                  "pointRencontre": null,
                                  "horaireDepart": "2099-01-15T12:00:00",
                                  "placesDisponibles": 2,
                                  "prixParPlace": 12.5,
                                  "preferences": {"climatisation": false, "fumeurAutorise": false, "animauxAutorises": false, "preferenceGenre": "TOUS"},
                                  "description": "Test local"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.idChauffeur").value("dev-chauffeur"))
                .andExpect(jsonPath("$.description").value("Test local"))
                .andExpect(jsonPath("$.reservationInstantanee").doesNotExist());
    }
}
