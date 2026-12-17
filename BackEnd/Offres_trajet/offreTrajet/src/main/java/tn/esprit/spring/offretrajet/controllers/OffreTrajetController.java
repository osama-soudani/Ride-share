package tn.esprit.spring.offretrajet.controllers;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import tn.esprit.spring.offretrajet.dto.*;
import tn.esprit.spring.offretrajet.entities.OffreTrajet;
import tn.esprit.spring.offretrajet.mappers.OffreTrajetMapper;
import tn.esprit.spring.offretrajet.services.OffreTrajetService;

import java.util.List;

@RestController
@RequestMapping("/api/driver-offers")
@RequiredArgsConstructor
@Tag(name = "Offres de trajet", description = "Publication et gestion des trajets proposés par les chauffeurs")
public class OffreTrajetController {

    private final OffreTrajetService service;

    @Value("${offre.dev-driver-id:dev-chauffeur}")
    private String devDriverId;

    @Operation(summary = "Publier une offre de trajet", description = "L'offre est créée avec le statut OUVERTE.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Offre créée"),
            @ApiResponse(responseCode = "400", description = "Données invalides", content = @Content)
    })
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('CHAUFFEUR', 'ADMIN')")
    public OffreTrajetResponse creer(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody OffreTrajetRequest req) {
        return OffreTrajetMapper.toResponse(service.creer(chauffeurId(jwt), OffreTrajetMapper.toEntity(req)));
    }

    @Operation(summary = "Lister les offres", description = "Toutes les offres, ou celles d'un chauffeur avec driverId.")
    @ApiResponse(responseCode = "200", description = "Liste des offres")
    @GetMapping
    public List<OffreTrajetResponse> lister(
            @Parameter(description = "Identifiant Keycloak du chauffeur")
            @RequestParam(required = false) String driverId) {
        List<OffreTrajet> offres = (driverId == null) ? service.lister() : service.parChauffeur(driverId);
        return offres.stream().map(OffreTrajetMapper::toResponse).toList();
    }

    @GetMapping("/mine")
    @PreAuthorize("hasAnyRole('CHAUFFEUR', 'ADMIN')")
    public List<OffreTrajetResponse> mesOffres(@AuthenticationPrincipal Jwt jwt) {
        return service.mesOffres(chauffeurId(jwt)).stream().map(OffreTrajetMapper::toResponse).toList();
    }

    @GetMapping("/mine/{id}")
    @PreAuthorize("hasAnyRole('CHAUFFEUR', 'ADMIN')")
    public OffreTrajetResponse monOffre(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        return OffreTrajetMapper.toResponse(service.trouverPourChauffeur(id, chauffeurId(jwt)));
    }

    @Operation(summary = "Lister les offres ouvertes", description = "Usage interne du service de matching.")
    @ApiResponse(responseCode = "200", description = "Offres au statut OUVERTE")
    @GetMapping("/actives")
    public List<OffreTrajetResponse> actives() {
        return service.actives().stream().map(OffreTrajetMapper::toResponse).toList();
    }

    @Operation(summary = "Suggérer un prix par place",
            description = "Prix indicatif calculé à partir de la distance (tarif configurable : offre.tarif-par-km).")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Prix suggéré et fourchette correcte"),
            @ApiResponse(responseCode = "400", description = "Distance invalide", content = @Content)
    })
    @GetMapping("/prix-suggere")
    public PrixSuggereResponse prixSuggere(
            @Parameter(description = "Distance du trajet en km", example = "167")
            @RequestParam @Positive double distanceKm) {
        return service.suggererPrix(distanceKm);
    }

    @Operation(summary = "Consulter une offre")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Offre trouvée"),
            @ApiResponse(responseCode = "404", description = "Offre introuvable", content = @Content)
    })
    @GetMapping("/{id}")
    public OffreTrajetResponse consulter(@PathVariable Long id) {
        return OffreTrajetMapper.toResponse(service.trouver(id));
    }

    @Operation(summary = "Modifier une offre", description = "Possible uniquement tant que l'offre est OUVERTE.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Offre modifiée"),
            @ApiResponse(responseCode = "400", description = "Données invalides", content = @Content),
            @ApiResponse(responseCode = "404", description = "Offre introuvable", content = @Content),
            @ApiResponse(responseCode = "409", description = "Offre non modifiable", content = @Content)
    })
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('CHAUFFEUR', 'ADMIN')")
    public OffreTrajetResponse modifier(
            @AuthenticationPrincipal Jwt jwt, @PathVariable Long id, @Valid @RequestBody OffreTrajetRequest req) {
        return OffreTrajetMapper.toResponse(
                    service.modifier(id, chauffeurId(jwt), OffreTrajetMapper.toEntity(req)));
    }

    @Operation(summary = "Supprimer une offre")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Offre supprimée"),
            @ApiResponse(responseCode = "404", description = "Offre introuvable", content = @Content)
    })
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('CHAUFFEUR', 'ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimer(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        service.supprimer(id, chauffeurId(jwt));
    }

    @Operation(summary = "Réduire les places disponibles",
            description = "Passe l'offre à COMPLETE quand il ne reste plus de place.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Places mises à jour"),
            @ApiResponse(responseCode = "400", description = "Nombre invalide", content = @Content),
            @ApiResponse(responseCode = "404", description = "Offre introuvable", content = @Content),
            @ApiResponse(responseCode = "409", description = "Pas assez de places", content = @Content)
    })
    @PatchMapping("/{id}/places")
    @PreAuthorize("hasAnyRole('CHAUFFEUR', 'ADMIN')")
    public OffreTrajetResponse reduirePlaces(
            @AuthenticationPrincipal Jwt jwt, @PathVariable Long id, @Valid @RequestBody PlacesRequest req) {
        return OffreTrajetMapper.toResponse(
                    service.reduirePlaces(id, chauffeurId(jwt), req.nombre()));
    }

    @Operation(summary = "Changer le statut d'une offre",
            description = "Cycle : OUVERTE, COMPLETE, EN_COURS, TERMINEE (ou ANNULEE).")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Statut mis à jour"),
            @ApiResponse(responseCode = "400", description = "Statut invalide", content = @Content),
            @ApiResponse(responseCode = "404", description = "Offre introuvable", content = @Content),
            @ApiResponse(responseCode = "409", description = "Transition interdite", content = @Content)
    })
    @PatchMapping("/{id}/statut")
    @PreAuthorize("hasAnyRole('CHAUFFEUR', 'ADMIN')")
    public OffreTrajetResponse changerStatut(
            @AuthenticationPrincipal Jwt jwt, @PathVariable Long id, @Valid @RequestBody StatutRequest req) {
        return OffreTrajetMapper.toResponse(
                    service.changerStatut(id, chauffeurId(jwt), req.statut()));
    }

    private String chauffeurId(Jwt jwt) {
            return jwt == null ? devDriverId : jwt.getSubject();
    }
}