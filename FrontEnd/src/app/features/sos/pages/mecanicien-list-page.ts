import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { apiErrorMessage } from '../../../core/utils/api-error';
import { ConfirmDialog } from '../../../shared/confirm-dialog/confirm-dialog';
import { Mecanicien } from '../models/sos.model';
import { SosService } from '../services/sos.service';
import { MecanicienDialog } from '../dialogs/sos-dialogs';

@Component({
  selector: 'app-mecanicien-list-page',
  imports: [DatePipe, MatCardModule, MatTableModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatChipsModule, MatFormFieldModule],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Mécaniciens</h1>
        <button mat-flat-button color="primary" (click)="creer()"><mat-icon>add</mat-icon> Nouveau mécanicien</button>
      </div>
      @if (erreur()) { <mat-error class="error-banner">{{ erreur() }}</mat-error> }
      <mat-card appearance="outlined">
        @if (chargement()) { <mat-progress-spinner mode="indeterminate" style="margin:16px" /> }
        <table mat-table [dataSource]="mecaniciens()" class="full-width">
          <ng-container matColumnDef="nom">
            <th mat-header-cell *matHeaderCellDef>Nom</th>
            <td mat-cell *matCellDef="let m"><strong>{{ m.nom }}</strong><br /><span class="hint">{{ m.telephone }}</span></td>
          </ng-container>
          <ng-container matColumnDef="specialites">
            <th mat-header-cell *matHeaderCellDef>Spécialités</th>
            <td mat-cell *matCellDef="let m">
              @for (s of m.specialites; track s) { <mat-chip style="margin-right:4px">{{ s }}</mat-chip> }
            </td>
          </ng-container>
          <ng-container matColumnDef="statut">
            <th mat-header-cell *matHeaderCellDef>Statut</th>
            <td mat-cell *matCellDef="let m">
              <span class="badge" [class]="m.statut">{{ m.statut }}</span>
              {{ m.disponible ? '· disponible' : '· indisponible' }}
            </td>
          </ng-container>
          <ng-container matColumnDef="rayon">
            <th mat-header-cell *matHeaderCellDef>Rayon / Note</th>
            <td mat-cell *matCellDef="let m">{{ m.rayonInterventionKm }} km · ★ {{ m.noteMoyenne ?? '—' }}</td>
          </ng-container>
          <ng-container matColumnDef="date">
            <th mat-header-cell *matHeaderCellDef>Depuis</th>
            <td mat-cell *matCellDef="let m">{{ m.dateCreation | date: 'dd/MM/yyyy' }}</td>
          </ng-container>
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let m">
              <div class="actions-cell">
                <button mat-stroked-button (click)="modifier(m)">Modifier</button>
                <button mat-stroked-button color="warn" (click)="supprimer(m)">Supprimer</button>
              </div>
            </td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns"></tr>
          <tr class="mat-row" *matNoDataRow><td class="mat-cell" colspan="6" style="text-align:center; padding:16px">Aucun mécanicien.</td></tr>
        </table>
      </mat-card>
    </div>
  `,
})
export class MecanicienListPage implements OnInit {
  private sos = inject(SosService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  mecaniciens = signal<Mecanicien[]>([]);
  erreur = signal('');
  chargement = signal(false);
  columns = ['nom', 'specialites', 'statut', 'rayon', 'date', 'actions'];

  ngOnInit(): void { this.charger(); }

  charger(): void {
    this.chargement.set(true);
    this.sos.listerMecaniciens().subscribe({
      next: (data) => { this.mecaniciens.set(data); this.erreur.set(''); this.chargement.set(false); },
      error: (e) => { this.erreur.set(apiErrorMessage(e)); this.chargement.set(false); },
    });
  }

  creer(): void {
    this.dialog.open(MecanicienDialog, { data: { mode: 'create' } }).afterClosed().subscribe((req) => {
      if (!req) return;
      this.sos.creerMecanicien(req).subscribe({
        next: () => { this.snack.open('Mécanicien créé', undefined, { duration: 2500 }); this.charger(); },
        error: (e) => this.erreur.set(apiErrorMessage(e)),
      });
    });
  }

  modifier(m: Mecanicien): void {
    this.dialog.open(MecanicienDialog, { data: { mode: 'edit', initial: m } }).afterClosed().subscribe((req) => {
      if (!req) return;
      this.sos.modifierMecanicien(m.id, req).subscribe({
        next: () => this.charger(),
        error: (e) => this.erreur.set(apiErrorMessage(e)),
      });
    });
  }

  supprimer(m: Mecanicien): void {
    this.dialog.open(ConfirmDialog, { data: { title: 'Supprimer le mécanicien', message: `Supprimer ${m.nom} ?`, confirmLabel: 'Supprimer' } })
      .afterClosed().subscribe((ok) => {
        if (!ok) return;
        this.sos.supprimerMecanicien(m.id).subscribe({
          next: () => this.charger(),
          error: (e) => this.erreur.set(apiErrorMessage(e)),
        });
      });
  }
}
