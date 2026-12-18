package tn.esprit.spring.offretrajet.controller;

import tn.esprit.spring.offretrajet.dto.CreateOffreRequest;
import tn.esprit.spring.offretrajet.dto.FinishRideRequest;
import tn.esprit.spring.offretrajet.dto.OffreResponse;
import tn.esprit.spring.offretrajet.service.OffreService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trajet")
@RequiredArgsConstructor
public class OffreController {

    private final OffreService offreService;

    @GetMapping("/offers")
    public ResponseEntity<List<OffreResponse>> listerOffres(
            @RequestParam String driverId
    ) {
        return ResponseEntity.ok(offreService.listerOffres(driverId));
    }

    @GetMapping("/offers/{id}")
    public ResponseEntity<OffreResponse> getOffre(
            @PathVariable Long id,
            @RequestParam String driverId
    ) {
        return ResponseEntity.ok(offreService.getOffre(id, driverId));
    }

    @PostMapping("/offers")
    public ResponseEntity<OffreResponse> creerOffre(
            @RequestBody CreateOffreRequest request
    ) {
        OffreResponse offre = offreService.creerOffre(request);
        return ResponseEntity.ok(offre);
    }

    @PostMapping("/offers/{id}/finish")
    public ResponseEntity<OffreResponse> terminerRide(
            @PathVariable Long id,
            @RequestBody FinishRideRequest request
    ) {
        OffreResponse offre = offreService.terminerRide(request);
        return ResponseEntity.ok(offre);
    }
}
