import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { DemandeCourse, DemandeCourseRequest, StatutDemande } from '../models/ride-request.model';

@Injectable({ providedIn: 'root' })
export class RideRequestService {
  private http = inject(HttpClient);
  // Passe par proxy.conf.json en dev ; plus tard : URL de l'API Gateway
  private readonly baseUrl = '/api/ride-requests';

  lister(idPassager?: string, statut?: StatutDemande | ''): Observable<DemandeCourse[]> {
    let params = new HttpParams();
    if (idPassager) params = params.set('idPassager', idPassager);
    if (statut) params = params.set('statut', statut);
    return this.http.get<DemandeCourse[]>(this.baseUrl, { params });
  }

  trouver(id: string): Observable<DemandeCourse> {
    return this.http.get<DemandeCourse>(`${this.baseUrl}/${id}`);
  }

  creer(req: DemandeCourseRequest): Observable<DemandeCourse> {
    return this.http.post<DemandeCourse>(this.baseUrl, req);
  }

  modifier(id: string, req: DemandeCourseRequest): Observable<DemandeCourse> {
    return this.http.put<DemandeCourse>(`${this.baseUrl}/${id}`, req);
  }

  changerStatut(id: string, statut: StatutDemande): Observable<DemandeCourse> {
    return this.http.patch<DemandeCourse>(`${this.baseUrl}/${id}/statut`, { statut });
  }

  annuler(id: string): Observable<DemandeCourse> {
    return this.http.patch<DemandeCourse>(`${this.baseUrl}/${id}/annuler`, {});
  }

  supprimer(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
