import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RouterLink } from '@angular/router';
import { ConfirmDialog } from '../../../shared/confirm-dialog/confirm-dialog';
import { apiErrorMessage } from '../../../core/utils/api-error';
import { DemandeCourse, STATUTS, StatutDemande, TRANSITIONS } from '../models/ride-request.model';
import { RideRequestService } from '../services/ride-request.service';

@Component({
  selector: 'app-ride-request-list-page',
  imports: [
    DatePipe, DecimalPipe, FormsModule, RouterLink,
    MatCardModule, MatTableModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule,
  ],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Demandes de course</h1>
        <a mat-flat-button color="primary" routerLink="/courses/new"><mat-icon>add</mat-icon> Nouvelle demande</a>
      </div>

      @if (erreur()) { <p class="error-banner"><mat-error>{{ erreur() }}</mat-error></p> }

      <div class="filters">
        <mat-form-field appearance="outline">
          <mat-label>ID passager</mat-label>
          <input matInput [(ngModel)]="idPassager" (keyup.enter)="charger()" />
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Statut</mat-label>
          <mat-select [(ngModel)]="statut">
            <mat-option value="">Tous les statuts</mat-option>
            @for (s of statuts; track s) { <mat-option [value]="s">{{ s }}</mat-option> }
          </mat-select>
        </mat-form-field>
        <button mat-stroked-button (click)="charger()"><mat-icon>filter_alt</mat-icon> Filtrer</button>
        <button mat-stroked-button (click)="charger(true)"><mat-icon>refresh</mat-icon> Actives seulement</button>
      </div>

      <mat-card appearance="outlined">
        @if (chargement()) { <mat-progress-spinner mode="indeterminate" style="margin:16px" /> }
        <table mat-table [dataSource]="demandes()" class="full-width">
          <ng-container matColumnDef="depart">
            <th mat-header-cell *matHeaderCellDef>Départ</th>
            <td mat-cell *matCellDef="let d">{{ d.depart.adresse || (d.depart.latitude + ', ' + d.depart.longitude) }}</td>
          </ng-container>
          <ng-container matColumnDef="destination">
            <th mat-header-cell *matHeaderCellDef>Destination</th>
            <td mat-cell *matCellDef="let d">{{ d.destination.adresse || (d.destination.latitude + ', ' + d.destination.longitude) }}</td>
          </ng-container>
          <ng-container matColumnDef="prix">
            <th mat-header-cell *matHeaderCellDef>Prix (TND)</th>
            <td mat-cell *matCellDef="let d">{{ d.prixPropose | number: '1.2-2' }}</td>
          </ng-container>
          <ng-container matColumnDef="statut">
            <th mat-header-cell *matHeaderCellDef>Statut</th>
            <td mat-cell *matCellDef="let d"><span class="badge" [class]="d.statut">{{ d.statut }}</span></td>
          </ng-container>
          <ng-container matColumnDef="date">
            <th mat-header-cell *matHeaderCellDef>Créée le</th>
            <td mat-cell *matCellDef="let d">{{ d.dateCreation | date: 'dd/MM/yyyy HH:mm' }}</td>
          </ng-container>
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let d">
              <div class="actions-cell">
                @if (d.statut === 'EN_ATTENTE') {
                  <a mat-stroked-button [routerLink]="['/courses', d.id, 'edit']">Modifier</a>
                }
                @for (next of transitions(d.statut); track next) {
                  @if (next !== 'ANNULEE') {
                    <button mat-stroked-button (click)="changerStatut(d, next)">→ {{ next }}</button>
                  }
                }
                @if (d.statut === 'EN_ATTENTE' || d.statut === 'ASSOCIEE') {
                  <button mat-stroked-button color="warn" (click)="annuler(d)">Annuler</button>
                }
                @if (d.statut === 'EN_ATTENTE' || d.statut === 'ANNULEE') {
                  <button mat-stroked-button color="warn" (click)="supprimer(d)">Supprimer</button>
                }
              </div>
            </td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns"></tr>
          <tr class="mat-row" *matNoDataRow><td class="mat-cell" colspan="6" style="text-align:center; padding:16px">Aucune demande.</td></tr>
        </table>
      </mat-card>
    </div>
  `,
})
export class RideRequestListPage implements OnInit {
  private service = inject(RideRequestService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  demandes = signal<DemandeCourse[]>([]);
  erreur = signal('');
  chargement = signal(false);
  statuts = STATUTS;
  columns = ['depart', 'destination', 'prix', 'statut', 'date', 'actions'];
  idPassager = '';
  statut: StatutDemande | '' = '';

  ngOnInit(): void { this.charger(); }
  transitions(s: StatutDemande): StatutDemande[] { return TRANSITIONS[s]; }

  charger(activesOnly = false): void {
    this.chargement.set(true);
    const call = activesOnly ? this.service.actives() : this.service.lister(this.idPassager.trim(), this.statut);
    call.subscribe({
      next: (data) => { this.demandes.set(data); this.erreur.set(''); this.chargement.set(false); },
      error: (e) => { this.erreur.set(apiErrorMessage(e)); this.chargement.set(false); },
    });
  }

  changerStatut(d: DemandeCourse, statut: StatutDemande): void {
    this.service.changerStatut(d.id, statut).subscribe({
      next: () => { this.snack.open('Statut mis à jour', undefined, { duration: 2500 }); this.charger(); },
      error: (e) => this.erreur.set(apiErrorMessage(e)),
    });
  }

  annuler(d: DemandeCourse): void {
    this.service.annuler(d.id).subscribe({
      next: () => this.charger(),
      error: (e) => this.erreur.set(apiErrorMessage(e)),
    });
  }

  supprimer(d: DemandeCourse): void {
    this.dialog.open(ConfirmDialog, { data: { title: 'Supprimer la demande', message: 'Supprimer définitivement cette demande ?', confirmLabel: 'Supprimer' } })
      .afterClosed().subscribe((ok) => {
        if (!ok) return;
        this.service.supprimer(d.id).subscribe({
          next: () => this.charger(),
          error: (e) => this.erreur.set(apiErrorMessage(e)),
        });
      });
  }
}
