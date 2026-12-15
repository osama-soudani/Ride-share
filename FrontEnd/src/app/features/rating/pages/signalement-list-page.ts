import { DatePipe } from '@angular/common';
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
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { apiErrorMessage } from '../../../core/utils/api-error';
import { ConfirmDialog } from '../../../shared/confirm-dialog/confirm-dialog';
import { Signalement, StatutSignalement } from '../models/rating.model';
import { RatingService } from '../services/rating.service';
import { SignalementDialog } from '../dialogs/signalement-dialog';

@Component({
  selector: 'app-signalement-list-page',
  imports: [
    DatePipe, FormsModule, MatCardModule, MatTableModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule,
  ],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Signalements</h1>
        <button mat-flat-button color="primary" (click)="creer()"><mat-icon>add</mat-icon> Nouveau signalement</button>
      </div>
      @if (erreur()) { <mat-error class="error-banner">{{ erreur() }}</mat-error> }

      <div class="filters">
        <mat-form-field appearance="outline">
          <mat-label>Statut</mat-label>
          <mat-select [(ngModel)]="statut">
            <mat-option value="">Tous</mat-option>
            <mat-option value="OUVERT">OUVERT</mat-option>
            <mat-option value="TRAITE">TRAITE</mat-option>
          </mat-select>
        </mat-form-field>
        <button mat-stroked-button (click)="charger()"><mat-icon>filter_alt</mat-icon> Filtrer</button>
      </div>

      <mat-card appearance="outlined">
        @if (chargement()) { <mat-progress-spinner mode="indeterminate" style="margin:16px" /> }
        <table mat-table [dataSource]="signalements()" class="full-width">
          <ng-container matColumnDef="motif">
            <th mat-header-cell *matHeaderCellDef>Motif</th>
            <td mat-cell *matCellDef="let s">{{ s.motif }}</td>
          </ng-container>
          <ng-container matColumnDef="auteur">
            <th mat-header-cell *matHeaderCellDef>Auteur</th>
            <td mat-cell *matCellDef="let s"><code>{{ s.idAuteur }}</code></td>
          </ng-container>
          <ng-container matColumnDef="cible">
            <th mat-header-cell *matHeaderCellDef>Cible</th>
            <td mat-cell *matCellDef="let s"><code>{{ s.idCible }}</code></td>
          </ng-container>
          <ng-container matColumnDef="statut">
            <th mat-header-cell *matHeaderCellDef>Statut</th>
            <td mat-cell *matCellDef="let s"><span class="badge" [class]="s.statut">{{ s.statut }}</span></td>
          </ng-container>
          <ng-container matColumnDef="date">
            <th mat-header-cell *matHeaderCellDef>Date</th>
            <td mat-cell *matCellDef="let s">{{ s.dateCreation | date: 'dd/MM/yyyy HH:mm' }}</td>
          </ng-container>
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let s">
              <div class="actions-cell">
                @if (s.statut === 'OUVERT') {
                  <button mat-stroked-button (click)="traiter(s)">Marquer traité</button>
                  <button mat-stroked-button (click)="modifier(s)">Modifier</button>
                }
                <button mat-stroked-button color="warn" (click)="supprimer(s)">Supprimer</button>
              </div>
            </td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns"></tr>
          <tr class="mat-row" *matNoDataRow><td class="mat-cell" colspan="6" style="text-align:center; padding:16px">Aucun signalement.</td></tr>
        </table>
      </mat-card>
    </div>
  `,
})
export class SignalementListPage implements OnInit {
  private service = inject(RatingService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  signalements = signal<Signalement[]>([]);
  erreur = signal('');
  chargement = signal(false);
  columns = ['motif', 'auteur', 'cible', 'statut', 'date', 'actions'];
  statut: StatutSignalement | '' = '';

  ngOnInit(): void { this.charger(); }

  charger(): void {
    this.chargement.set(true);
    this.service.listerSignalements(this.statut).subscribe({
      next: (data) => { this.signalements.set(data); this.erreur.set(''); this.chargement.set(false); },
      error: (e) => { this.erreur.set(apiErrorMessage(e)); this.chargement.set(false); },
    });
  }

  creer(): void {
    this.dialog.open(SignalementDialog, { data: { mode: 'create' } }).afterClosed().subscribe((req) => {
      if (!req) return;
      this.service.creerSignalement(req as any).subscribe({
        next: () => { this.snack.open('Signalement créé', undefined, { duration: 2500 }); this.charger(); },
        error: (e) => this.erreur.set(apiErrorMessage(e)),
      });
    });
  }

  modifier(s: Signalement): void {
    this.dialog.open(SignalementDialog, { data: { mode: 'edit', initial: s } }).afterClosed().subscribe((req) => {
      if (!req) return;
      this.service.modifierSignalement(s.id, req as any).subscribe({
        next: () => this.charger(),
        error: (e) => this.erreur.set(apiErrorMessage(e)),
      });
    });
  }

  traiter(s: Signalement): void {
    this.service.traiterSignalement(s.id).subscribe({
      next: () => { this.snack.open('Signalement traité', undefined, { duration: 2500 }); this.charger(); },
      error: (e) => this.erreur.set(apiErrorMessage(e)),
    });
  }

  supprimer(s: Signalement): void {
    this.dialog.open(ConfirmDialog, { data: { title: 'Supprimer le signalement', message: 'Supprimer ce signalement ?', confirmLabel: 'Supprimer' } })
      .afterClosed().subscribe((ok) => {
        if (!ok) return;
        this.service.supprimerSignalement(s.id).subscribe({
          next: () => this.charger(),
          error: (e) => this.erreur.set(apiErrorMessage(e)),
        });
      });
  }
}
