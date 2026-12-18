import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';




export interface OffreTrajet {
  id: number;
  driverId: string;
  villeDepart: string;
  villeDestination: string;
  prixAttendu: number;
  dateCreation: string;
  dateExpiration: string;
  statut: string;
  courseRefId?: string;
}

export interface CreateOffreRequest {
  driverId: string;
  villeDepart: string;
  villeDestination: string;
  prixAttendu: number;
  dateExpiration: string;
}

export interface FinishRideRequest {
  driverId: string;
  courseId: string;
  montantGagne: number;
}

/**
 * offreTrajet service (:8089) — gateway: /api/trajet/**.
 * Appelle le payment-service en interne pour les frais de création (50 RC)
 * et la commission (10%).
 */
@Injectable({ providedIn: 'root' })
export class TrajetService {
  private http = inject(HttpClient);
  private readonly trajetUrl = `${environment.apiUrl}/api/trajet`;
  private readonly paymentUrl = `${environment.apiUrl}/api/payment`;

  listerOffres(driverId: string): Observable<OffreTrajet[]> {
    return this.http.get<OffreTrajet[]>(`${this.trajetUrl}/offers`, { params: new HttpParams().set('driverId', driverId) });
  }

  getOffre(id: number, driverId: string): Observable<OffreTrajet> {
    return this.http.get<OffreTrajet>(`${this.trajetUrl}/offers/${id}`, { params: new HttpParams().set('driverId', driverId) });
  }

  creerOffre(req: CreateOffreRequest): Observable<OffreTrajet> {
    return this.http.post<OffreTrajet>(`${this.trajetUrl}/offers`, req);
  }

  terminerRide(req: FinishRideRequest): Observable<OffreTrajet> {
    return this.http.post<OffreTrajet>(`${this.trajetUrl}/offers/${req.courseId}/finish`, req);
  }

  peutVoirLesCourses(driverId: string): Observable<{ allowed: boolean; currentBalance: number; minimumRequired: number }> {
    return this.http.get<{ allowed: boolean; currentBalance: number; minimumRequired: number }>(`${this.paymentUrl}/balance/${driverId}/can-see-rides`);
  }
}
