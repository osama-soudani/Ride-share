package com.rideshare.sos.controller;

import com.rideshare.sos.dto.request.TerminerRequest;
import com.rideshare.sos.dto.response.DemandeSOSResponse;
import com.rideshare.sos.dto.response.InterventionResponse;
import com.rideshare.sos.service.ClotureService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;

@RestController
@RequestMapping("/api/demandes-sos")
@Tag(name = "Cloture", description = "Finish or cancel an SOS request")
public class ClotureController {

    private final ClotureService service;

    public ClotureController(ClotureService service) {
        this.service = service;
    }

    @PostMapping("/{id}/terminer")
    @Operation(summary = "Finish an SOS request",
            description = "Creates the intervention, closes the request and frees the mechanic. Only ASSIGNEE requests.")
    @ApiResponse(responseCode = "201", description = "Intervention created, request TERMINEE")
    @ApiResponse(responseCode = "400", description = "Invalid input",
            content = @Content(schema = @Schema(implementation = ProblemDetail.class)))
    @ApiResponse(responseCode = "404", description = "Request not found",
            content = @Content(schema = @Schema(implementation = ProblemDetail.class)))
    @ApiResponse(responseCode = "409", description = "Request is not ASSIGNEE",
            content = @Content(schema = @Schema(implementation = ProblemDetail.class)))
    public ResponseEntity<InterventionResponse> terminer(@PathVariable Long id,
                                                         @Valid @RequestBody TerminerRequest request) {
        InterventionResponse created = service.terminer(id, request);
        URI location = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/api/interventions/{id}").buildAndExpand(created.id()).toUri();
        return ResponseEntity.created(location).body(created);
    }

    @PostMapping("/{id}/annuler")
    @Operation(summary = "Cancel an SOS request",
            description = "Allowed for EN_ATTENTE, ASSIGNEE and EN_ROUTE. Frees the assigned mechanic.")
    @ApiResponse(responseCode = "404", description = "Request not found",
            content = @Content(schema = @Schema(implementation = ProblemDetail.class)))
    @ApiResponse(responseCode = "409", description = "Request can no longer be cancelled",
            content = @Content(schema = @Schema(implementation = ProblemDetail.class)))
    public DemandeSOSResponse annuler(@PathVariable Long id) {
        return service.annuler(id);
    }
}