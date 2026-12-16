import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Page } from '../../../core/models/page.model';
import {
  Evaluation, EvaluationRequest, EvaluationUpdateRequest, MoyenneResponse,
  Signalement, SignalementRequest, SignalementUpdateRequest, StatutSignalement,
} from '../models/rating.model';

/** ratingService (:8087) — gateway: /api/rating/** rewritten to /api/**. */
@Injectable({ providedIn: 'root' })
export class RatingService {
  private http = inject(HttpClient);
  private readonly evaluationsUrl = `${environment.apiUrl}/api/rating/evaluations`;
  private readonly signalementsUrl = `${environment.apiUrl}/api/rating/signalements`;

  listerEvaluations(page = 0, size = 10): Observable<Page<Evaluation>> {
    return this.http.get<Page<Evaluation>>(this.evaluationsUrl, { params: new HttpParams().set('page', page).set('size', size) });
  }

  evaluationsParCible(idCible: string, page = 0, size = 10): Observable<Page<Evaluation>> {
    return this.http.get<Page<Evaluation>>(`${this.evaluationsUrl}/cible/${idCible}`, { params: new HttpParams().set('page', page).set('size', size) });
  }

  moyenne(idCible: string): Observable<MoyenneResponse> {
    return this.http.get<MoyenneResponse>(`${this.evaluationsUrl}/cible/${idCible}/moyenne`);
  }

  evaluationsParCourse(idCourse: string): Observable<Evaluation[]> {
    return this.http.get<Evaluation[]>(`${this.evaluationsUrl}/course/${idCourse}`);
  }

  creerEvaluation(req: EvaluationRequest): Observable<Evaluation> {
    return this.http.post<Evaluation>(this.evaluationsUrl, req);
  }

  modifierEvaluation(id: string, req: EvaluationUpdateRequest): Observable<Evaluation> {
    return this.http.put<Evaluation>(`${this.evaluationsUrl}/${id}`, req);
  }

  supprimerEvaluation(id: string): Observable<void> {
    return this.http.delete<void>(`${this.evaluationsUrl}/${id}`);
  }

  listerSignalements(statut?: StatutSignalement | ''): Observable<Signalement[]> {
    let params = new HttpParams();
    if (statut) params = params.set('statut', statut);
    return this.http.get<Signalement[]>(this.signalementsUrl, { params });
  }

  signalementsParAuteur(idAuteur: string): Observable<Signalement[]> {
    return this.http.get<Signalement[]>(`${this.signalementsUrl}/auteur/${idAuteur}`);
  }

  creerSignalement(req: SignalementRequest): Observable<Signalement> {
    return this.http.post<Signalement>(this.signalementsUrl, req);
  }

  modifierSignalement(id: string, req: SignalementUpdateRequest): Observable<Signalement> {
    return this.http.put<Signalement>(`${this.signalementsUrl}/${id}`, req);
  }

  traiterSignalement(id: string): Observable<Signalement> {
    return this.http.patch<Signalement>(`${this.signalementsUrl}/${id}/traiter`, {});
  }

  supprimerSignalement(id: string): Observable<void> {
    return this.http.delete<void>(`${this.signalementsUrl}/${id}`);
  }
}
