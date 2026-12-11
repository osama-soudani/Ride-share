import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DemandeCourse, STATUTS, StatutDemande, TRANSITIONS } from '../../models/ride-request.model';
import { RideRequestService } from '../../services/ride-request.service';

@Component({
  selector: 'app-ride-request-list',
  imports: [FormsModule, RouterLink, DatePipe, DecimalPipe],
  template: `
    <div class="header">
      <h2>Demandes de course</h2>
      <a routerLink="/new" class="btn primary">+ Nouvelle demande</a>
    </div>

    <div class="filters">
      <input placeholder="ID passager" [(ngModel)]="idPassager" />
      <select [(ngModel)]="statut">
        <option value="">Tous les statuts</option>
        @for (s of statuts; track s) {
          <option [value]="s">{{ s }}</option>
        }
      </select>
      <button class="btn" (click)="charger()">Filtrer</button>
    </div>

    @if (erreur()) {
      <p class="error">{{ erreur() }}</p>
    }

    <table>
      <thead>
        <tr>
          <th>Départ</th><th>Destination</th><th>Prix (TND)</th>
          <th>Statut</th><th>Créée le</th><th>Actions</th>
        </tr>
      </thead>
      <tbody>
        @for (d of demandes(); track d.id) {
          <tr>
            <td>{{ d.depart.adresse || (d.depart.latitude + ', ' + d.depart.longitude) }}</td>
            <td>{{ d.destination.adresse || (d.destination.latitude + ', ' + d.destination.longitude) }}</td>
            <td>{{ d.prixPropose | number: '1.2-2' }}</td>
            <td><span class="badge" [class]="d.statut">{{ d.statut }}</span></td>
            <td>{{ d.dateCreation | date: 'dd/MM/yyyy HH:mm' }}</td>
            <td class="actions">
              @if (d.statut === 'EN_ATTENTE') {
                <a [routerLink]="['/edit', d.id]" class="btn">Modifier</a>
              }
              @for (next of transitions(d.statut); track next) {
                @if (next !== 'ANNULEE') {
                  <button class="btn" (click)="changerStatut(d, next)">→ {{ next }}</button>
                }
              }
              @if (d.statut === 'EN_ATTENTE' || d.statut === 'ASSOCIEE') {
                <button class="btn warn" (click)="annuler(d)">Annuler</button>
              }
              @if (d.statut === 'EN_ATTENTE' || d.statut === 'ANNULEE') {
                <button class="btn danger" (click)="supprimer(d)">Supprimer</button>
              }
            </td>
          </tr>
        } @empty {
          <tr><td colspan="6" class="empty">Aucune demande.</td></tr>
        }
      </tbody>
    </table>
  `,
})
export class RideRequestList implements OnInit {
  private service = inject(RideRequestService);

  demandes = signal<DemandeCourse[]>([]);
  erreur = signal('');
  statuts = STATUTS;
  idPassager = '';
  statut: StatutDemande | '' = '';

  ngOnInit() {
    this.charger();
  }

  transitions(s: StatutDemande) {
    return TRANSITIONS[s];
  }

  charger() {
    this.service.lister(this.idPassager.trim(), this.statut).subscribe({
      next: (data) => { this.demandes.set(data); this.erreur.set(''); },
      error: (e) => this.erreur.set(this.msg(e)),
    });
  }

  changerStatut(d: DemandeCourse, statut: StatutDemande) {
    this.service.changerStatut(d.id, statut).subscribe({
      next: () => this.charger(),
      error: (e) => this.erreur.set(this.msg(e)),
    });
  }

  annuler(d: DemandeCourse) {
    if (!confirm('Annuler cette demande ?')) return;
    this.service.annuler(d.id).subscribe({
      next: () => this.charger(),
      error: (e) => this.erreur.set(this.msg(e)),
    });
  }

  supprimer(d: DemandeCourse) {
    if (!confirm('Supprimer définitivement cette demande ?')) return;
    this.service.supprimer(d.id).subscribe({
      next: () => this.charger(),
      error: (e) => this.erreur.set(this.msg(e)),
    });
  }

  private msg(e: any): string {
    return e?.error?.message ?? 'Erreur de communication avec le serveur';
  }
}
