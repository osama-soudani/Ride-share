package com.rideshare.sos.controller;

import com.rideshare.sos.dto.request.AssignRequest;
import com.rideshare.sos.dto.response.CandidatResponse;
import com.rideshare.sos.dto.response.DemandeSOSResponse;
import com.rideshare.sos.service.DispatchService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/demandes-sos")
@Tag(name = "Dispatch", description = "Find suitable nearby mechanics and assign one to an SOS request")
public class DispatchController {

    private final DispatchService service;

    public DispatchController(DispatchService service) {
        this.service = service;
    }

    @GetMapping("/{id}/mecaniciens-proches")
    @Operation(summary = "Find suitable mechanics",
            description = "ACTIF, available, right specialty, inside their own radius. Closest first.")
    @ApiResponse(responseCode = "404", description = "SOS request not found",
            content = @Content(schema = @Schema(implementation = ProblemDetail.class)))
    public List<CandidatResponse> findCandidates(@PathVariable Long id) {
        return service.findCandidates(id);
    }

    @PostMapping("/{id}/assigner")
    @Operation(summary = "Assign a mechanic",
            description = "Assigns the given mechanic, or the closest candidate if the body is empty.")
    @ApiResponse(responseCode = "404", description = "Request or mechanic not found",
            content = @Content(schema = @Schema(implementation = ProblemDetail.class)))
    @ApiResponse(responseCode = "409", description = "Request not EN_ATTENTE, or no suitable mechanic",
            content = @Content(schema = @Schema(implementation = ProblemDetail.class)))
    public DemandeSOSResponse assign(@PathVariable Long id,
                                     @Valid @RequestBody(required = false) AssignRequest request) {
        return service.assign(id, request == null ? null : request.idMecanicien());
    }
}