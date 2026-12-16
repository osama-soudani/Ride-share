import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Page } from '../../../core/models/page.model';
import {
  CommissionRequest, RechargeRequest, Solde, SoldeCreateRequest, SoldeUpdateRequest, Transaction,
} from '../models/payment.model';

/**
 * payment-service (:8085) — gateway: /api/payment/** -> /api/payments/**.
 * Requires a Keycloak JWT (non-dev profile); a driver may only read his own
 * balance/history (backend checks JWT sub == driverId, unless ADMIN).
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

  creerSolde(req: SoldeCreateRequest): Observable<Solde> {
    return this.http.post<Solde>(`${this.baseUrl}/balances`, req);
  }

  /** soldeId path variable — backend expects the SoldeChauffeur id. */
  modifierSolde(soldeId: string, req: SoldeUpdateRequest): Observable<Solde> {
    return this.http.put<Solde>(`${this.baseUrl}/balances/${soldeId}`, req);
  }

  supprimerSolde(soldeId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/balances/${soldeId}`);
  }

  recharger(req: RechargeRequest): Observable<Transaction> {
    return this.http.post<Transaction>(`${this.baseUrl}/recharge`, req);
  }

  preleverCommission(req: CommissionRequest): Observable<Transaction> {
    return this.http.post<Transaction>(`${this.baseUrl}/commission`, req);
  }

  historique(driverId: string): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${this.baseUrl}/history/${driverId}`);
  }
}
