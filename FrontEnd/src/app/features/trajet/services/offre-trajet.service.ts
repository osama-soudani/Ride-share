import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  OffreTrajet,
  OffreTrajetRequest,
  StatutOffre,
} from '../models/offre-trajet.model';

@Injectable({ providedIn: 'root' })
export class OffreTrajetService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/trajet`;

  mesOffres(): Observable<OffreTrajet[]> {
    return this.http.get<OffreTrajet[]>(`${this.baseUrl}/mine`);
  }

  offreDuChauffeur(id: number): Observable<OffreTrajet> {
    return this.http.get<OffreTrajet>(`${this.baseUrl}/mine/${id}`);
  }

  creer(request: OffreTrajetRequest): Observable<OffreTrajet> {
    return this.http.post<OffreTrajet>(this.baseUrl, request);
  }

  modifier(id: number, request: OffreTrajetRequest): Observable<OffreTrajet> {
    return this.http.put<OffreTrajet>(`${this.baseUrl}/${id}`, request);
  }

  changerStatut(id: number, statut: StatutOffre): Observable<OffreTrajet> {
    return this.http.patch<OffreTrajet>(`${this.baseUrl}/${id}/statut`, { statut });
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
