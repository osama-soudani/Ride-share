import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { OffreTrajet, OffreTrajetRequest, PlacesRequest } from '../models/offre-trajet.model';

@Injectable({ providedIn: 'root' })
export class OffreTrajetService {
  private http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/api/driver-offers`;

  lister(): Observable<OffreTrajet[]> {
    return this.http.get<OffreTrajet[]>(this.base);
  }

  actives(): Observable<OffreTrajet[]> {
    return this.http.get<OffreTrajet[]>(`${this.base}/actives`);
  }

  parChauffeur(driverId: string): Observable<OffreTrajet[]> {
    return this.http.get<OffreTrajet[]>(this.base, { params: { driverId } });
  }

  creer(req: OffreTrajetRequest): Observable<OffreTrajet> {
    return this.http.post<OffreTrajet>(this.base, req);
  }

  /** Passenger books seats — triggers RabbitMQ event → auto-creates chat conversation */
  reserverPlaces(id: number, req: PlacesRequest): Observable<OffreTrajet> {
    return this.http.patch<OffreTrajet>(`${this.base}/${id}/places`, req);
  }

  changerStatut(id: number, statut: string): Observable<OffreTrajet> {
    return this.http.patch<OffreTrajet>(`${this.base}/${id}/statut`, { statut });
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
