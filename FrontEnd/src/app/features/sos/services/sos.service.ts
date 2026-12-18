import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

import {
  Candidat, DemandeSOS, DemandeSOSRequest, DemandeSOSUpdateRequest, Estimation,
  Intervention, InterventionRequest, Mecanicien, MecanicienRequest, TerminerRequest,
} from '../models/sos.model';

/**
 * sos-service (:8090) — gateway: /api/sos/** rewritten to /api/**.
 * Covers demandes-sos, dispatch (proches/assigner), clôture (terminer/annuler),
 * ML (estimer), mecaniciens, interventions and anomaly detection.
 */
@Injectable({ providedIn: 'root' })
export class SosService {
  private http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api/sos`;

  // --- Demandes SOS ---
  listerDemandes(): Observable<DemandeSOS[]> { return this.http.get<DemandeSOS[]>(`${this.base}/demandes-sos`); }
  demandesParChauffeur(idChauffeur: string): Observable<DemandeSOS[]> { return this.http.get<DemandeSOS[]>(`${this.base}/demandes-sos/chauffeur/${idChauffeur}`); }
  trouverDemande(id: number): Observable<DemandeSOS> { return this.http.get<DemandeSOS>(`${this.base}/demandes-sos/${id}`); }
  creerDemande(req: DemandeSOSRequest): Observable<DemandeSOS> { return this.http.post<DemandeSOS>(`${this.base}/demandes-sos`, req); }
  modifierDemande(id: number, req: DemandeSOSUpdateRequest): Observable<DemandeSOS> { return this.http.put<DemandeSOS>(`${this.base}/demandes-sos/${id}`, req); }
  supprimerDemande(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/demandes-sos/${id}`); }

  // --- Dispatch ---
  mecaniciensProches(id: number): Observable<Candidat[]> { return this.http.get<Candidat[]>(`${this.base}/demandes-sos/${id}/mecaniciens-proches`); }
  assigner(id: number, idMecanicien?: number | null): Observable<DemandeSOS> {
    return this.http.post<DemandeSOS>(`${this.base}/demandes-sos/${id}/assigner`, idMecanicien ? { idMecanicien } : {});
  }

  // --- Clôture ---
  terminer(id: number, req: TerminerRequest): Observable<Intervention> { return this.http.post<Intervention>(`${this.base}/demandes-sos/${id}/terminer`, req); }
  annuler(id: number): Observable<DemandeSOS> { return this.http.post<DemandeSOS>(`${this.base}/demandes-sos/${id}/annuler`, {}); }

  // --- ML / anomalies ---
  estimer(idDemande: number): Observable<Estimation> { return this.http.post<Estimation>(`${this.base}/ml/demandes/${idDemande}/estimer`, {}); }
  /** The driver id is read from the JWT by sos-service (ownership check → 403). */
  analyserAnomalie(interventionId: number): Observable<any> {
    return this.http.get(`${this.base}/anomalies/${interventionId}`);
  }

  // --- Mécaniciens ---
  listerMecaniciens(): Observable<Mecanicien[]> { return this.http.get<Mecanicien[]>(`${this.base}/mecaniciens`); }
  creerMecanicien(req: MecanicienRequest): Observable<Mecanicien> { return this.http.post<Mecanicien>(`${this.base}/mecaniciens`, req); }
  modifierMecanicien(id: number, req: MecanicienRequest): Observable<Mecanicien> { return this.http.put<Mecanicien>(`${this.base}/mecaniciens/${id}`, req); }
  supprimerMecanicien(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/mecaniciens/${id}`); }

  // --- Interventions ---
  listerInterventions(): Observable<Intervention[]> { return this.http.get<Intervention[]>(`${this.base}/interventions`); }
  interventionParDemande(idDemande: number): Observable<Intervention> { return this.http.get<Intervention>(`${this.base}/interventions/demande/${idDemande}`); }
  creerIntervention(req: InterventionRequest): Observable<Intervention> { return this.http.post<Intervention>(`${this.base}/interventions`, req); }
  modifierIntervention(id: number, req: InterventionRequest): Observable<Intervention> { return this.http.put<Intervention>(`${this.base}/interventions/${id}`, req); }
  supprimerIntervention(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/interventions/${id}`); }
}
