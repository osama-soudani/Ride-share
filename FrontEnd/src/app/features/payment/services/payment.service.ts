import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Page } from '../../../core/models/page.model';
import {
  CanSeeRidesResponse, CommissionRequest, CreateRideFeeRequest, RechargeRequest,
  Solde, SoldeCreateRequest, SoldeUpdateRequest, Transaction,
} from '../models/payment.model';

/**
 * payment-service (:8085) — gateway: /api/payment/** -> /api/payments/**.
 * Toutes les politiques métier (commission 10%, frais création 50 RC, min 100 RC pour voir,
 * min 1000 RC pour recharger) sont côté backend.
 */
@Injectable({ providedIn: 'root' })
export class PaymentService {
  private http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/payment`;

  listerSoldes(page = 0, size = 10): Observable<Page<Solde>> {
    return this.http.get<Page<Solde>>(`${this.baseUrl}/balances`, { params: new HttpParams().set('page', page).set('size', size) });
  }

  consulterSolde(driverId: string): Observable<Solde> {
    return this.http.get<Solde>(`${this.baseUrl}/balance/${driverId}`);
  }

  /**
   * Vérifie si le chauffeur peut voir les offres (solde >= 100 RC).
   */
  peutVoirLesCourses(driverId: string): Observable<CanSeeRidesResponse> {
    return this.http.get<CanSeeRidesResponse>(`${this.baseUrl}/balance/${driverId}/can-see-rides`);
  }

  creerSolde(req: SoldeCreateRequest): Observable<Solde> {
    return this.http.post<Solde>(`${this.baseUrl}/balances`, req);
  }

  modifierSolde(soldeId: string, req: SoldeUpdateRequest): Observable<Solde> {
    return this.http.put<Solde>(`${this.baseUrl}/balances/${soldeId}`, req);
  }

  supprimerSolde(soldeId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/balances/${soldeId}`);
  }

  /**
   * Recharge le compte chauffeur. Minimum 1000 RC (10 TND).
   */
  recharger(req: RechargeRequest): Observable<Transaction> {
    return this.http.post<Transaction>(`${this.baseUrl}/recharge`, req);
  }

  /**
   * Prélève 10% de commission après une course terminée.
   * Appelé par Offres_trajet (service interne).
   */
  preleverCommission(req: CommissionRequest): Observable<Transaction> {
    return this.http.post<Transaction>(`${this.baseUrl}/commission`, req);
  }

  /**
   * Prélève 50 RC forfaitaires pour publier une offre.
   * Appelé par Offres_trajet (service interne).
   */
  preleverCreateRideFee(req: CreateRideFeeRequest): Observable<Transaction> {
    return this.http.post<Transaction>(`${this.baseUrl}/create-ride-fee`, req);
  }

  historique(driverId: string): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${this.baseUrl}/history/${driverId}`);
  }
}
