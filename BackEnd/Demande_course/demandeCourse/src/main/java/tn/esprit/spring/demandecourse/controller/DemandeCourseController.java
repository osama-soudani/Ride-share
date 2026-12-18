package tn.esprit.spring.demandecourse.controller;

import tn.esprit.spring.demandecourse.dto.DemandeCourseRequest;
import tn.esprit.spring.demandecourse.dto.StatutUpdateRequest;
import tn.esprit.spring.demandecourse.model.DemandeCourse;
import tn.esprit.spring.demandecourse.model.StatutDemande;
import tn.esprit.spring.demandecourse.service.DemandeCourseService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ride-requests")
public class DemandeCourseController {

    private final DemandeCourseService service;

    public DemandeCourseController(DemandeCourseService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DemandeCourse creer(@Valid @RequestBody DemandeCourseRequest req) {
        return service.creer(req);
    }

    @GetMapping
    public List<DemandeCourse> lister(@RequestParam(required = false) String idPassager,
                                      @RequestParam(required = false) StatutDemande statut) {
        return service.lister(idPassager, statut);
    }

    @GetMapping("/actives")
    public List<DemandeCourse> actives() {
        return service.listerActives();
    }

    @GetMapping("/{id}")
    public DemandeCourse trouver(@PathVariable String id) {
        return service.trouver(id);
    }

    @PutMapping("/{id}")
    public DemandeCourse modifier(@PathVariable String id, @Valid @RequestBody DemandeCourseRequest req) {
        return service.modifier(id, req);
    }

    @PatchMapping("/{id}/statut")
    public DemandeCourse changerStatut(@PathVariable String id, @Valid @RequestBody StatutUpdateRequest req) {
        return service.changerStatut(id, req.statut(), req.driverId(), req.passengerId());
    }

    @PatchMapping("/{id}/annuler")
    public DemandeCourse annuler(@PathVariable String id) {
        return service.annuler(id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimer(@PathVariable String id) {
        service.supprimer(id);
    }
}
