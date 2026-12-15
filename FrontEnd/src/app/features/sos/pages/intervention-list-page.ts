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
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { apiErrorMessage } from '../../../core/utils/api-error';
import { ConfirmDialog } from '../../../shared/confirm-dialog/confirm-dialog';
import { Intervention } from '../models/sos.model';
import { SosService } from '../services/sos.service';
import { InterventionDialog } from '../dialogs/sos-dialogs';

@Component({
  selector: 'app-intervention-list-page',
  imports: [
    DatePipe, DecimalPipe, FormsModule, MatCardModule, MatTableModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule,
  ],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Interventions</h1>
        <button mat-flat-button color="primary" (click)="creer()"><mat-icon>add</mat-icon> Nouvelle intervention</button>
      </div>
      @if (erreur()) { <mat-error class="error-banner">{{ erreur() }}</mat-error> }
      <div class="filters">
        <mat-form-field appearance="outline">
          <mat-label>ID demande SOS</mat-label>
          <input matInput type="number" [(ngModel)]="idDemande" (keyup.enter)="chargerParDemande()" />
        </mat-form-field>
        <button mat-stroked-button (click)="chargerParDemande()"><mat-icon>filter_alt</mat-icon> Intervention de la demande</button>
        <button mat-stroked-button (click)="charger()"><mat-icon>refresh</mat-icon> Tout afficher</button>
      </div>
      <mat-card appearance="outlined">
        @if (chargement()) { <mat-progress-spinner mode="indeterminate" style="margin:16px" /> }
        <table mat-table [dataSource]="interventions()" class="full-width">
          <ng-container matColumnDef="id">
            <th mat-header-cell *matHeaderCellDef>#</th>
            <td mat-cell *matCellDef="let i">{{ i.id }}</td>
          </ng-container>
          <ng-container matColumnDef="refs">
            <th mat-header-cell *matHeaderCellDef>Demande / Mécanicien</th>
            <td mat-cell *matCellDef="let i">SOS #{{ i.idDemande }} · Méc. #{{ i.idMecanicien }}</td>
          </ng-container>
          <ng-container matColumnDef="diagnostic">
            <th mat-header-cell *matHeaderCellDef>Diagnostic</th>
            <td mat-cell *matCellDef="let i">{{ i.diagnostic }}<br /><span class="hint">{{ (i.piecesRemplacees || []).join(', ') }}</span></td>
          </ng-container>
          <ng-container matColumnDef="duree">
            <th mat-header-cell *matHeaderCellDef>Durée</th>
            <td mat-cell *matCellDef="let i">{{ i.dureeMinutes }} min</td>
          </ng-container>
          <ng-container matColumnDef="cout">
            <th mat-header-cell *matHeaderCellDef>Coût final</th>
            <td mat-cell *matCellDef="let i">{{ i.coutFinal | number: '1.2-2' }} TND</td>
          </ng-container>
          <ng-container matColumnDef="dates">
            <th mat-header-cell *matHeaderCellDef>Début → Fin</th>
            <td mat-cell *matCellDef="let i">{{ i.dateDebut | date: 'dd/MM HH:mm' }} → {{ i.dateFin | date: 'dd/MM HH:mm' }}</td>
          </ng-container>
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let i">
              <div class="actions-cell">
                <button mat-stroked-button (click)="modifier(i)">Modifier</button>
                <button mat-stroked-button color="warn" (click)="supprimer(i)">Supprimer</button>
              </div>
            </td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns"></tr>
          <tr class="mat-row" *matNoDataRow><td class="mat-cell" colspan="7" style="text-align:center; padding:16px">Aucune intervention.</td></tr>
        </table>
      </mat-card>
      <p class="hint">Une demande SOS ne peut avoir qu’une seule intervention (contrainte backend, 409 sinon). Pour clôturer proprement, utilisez « Terminer » depuis le détail d’une demande SOS.</p>
    </div>
  `,
})
export class InterventionListPage implements OnInit {
  private sos = inject(SosService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  interventions = signal<Intervention[]>([]);
  erreur = signal('');
  chargement = signal(false);
  columns = ['id', 'refs', 'diagnostic', 'duree', 'cout', 'dates', 'actions'];
  idDemande: number | null = null;

  ngOnInit(): void { this.charger(); }

  charger(): void {
    this.chargement.set(true);
    this.sos.listerInterventions().subscribe({
      next: (data) => { this.interventions.set(data); this.erreur.set(''); this.chargement.set(false); },
      error: (e) => { this.erreur.set(apiErrorMessage(e)); this.chargement.set(false); },
    });
  }

  chargerParDemande(): void {
    if (!this.idDemande) { this.erreur.set('ID demande requis.'); return; }
    this.chargement.set(true);
    this.sos.interventionParDemande(this.idDemande).subscribe({
      next: (i) => { this.interventions.set([i]); this.erreur.set(''); this.chargement.set(false); },
      error: (e) => { this.interventions.set([]); this.erreur.set(apiErrorMessage(e)); this.chargement.set(false); },
    });
  }

  creer(): void {
    this.dialog.open(InterventionDialog, { data: { mode: 'create' } }).afterClosed().subscribe((req) => {
      if (!req) return;
      this.sos.creerIntervention(req).subscribe({
        next: () => { this.snack.open('Intervention créée', undefined, { duration: 2500 }); this.charger(); },
        error: (e) => this.erreur.set(apiErrorMessage(e)),
      });
    });
  }

  modifier(i: Intervention): void {
    this.dialog.open(InterventionDialog, { data: { mode: 'edit', initial: i } }).afterClosed().subscribe((req) => {
      if (!req) return;
      this.sos.modifierIntervention(i.id, req).subscribe({
        next: () => this.charger(),
        error: (e) => this.erreur.set(apiErrorMessage(e)),
      });
    });
  }

  supprimer(i: Intervention): void {
    this.dialog.open(ConfirmDialog, { data: { title: 'Supprimer l’intervention', message: `Supprimer l’intervention #${i.id} ?`, confirmLabel: 'Supprimer' } })
      .afterClosed().subscribe((ok) => {
        if (!ok) return;
        this.sos.supprimerIntervention(i.id).subscribe({
          next: () => this.charger(),
          error: (e) => this.erreur.set(apiErrorMessage(e)),
        });
      });
  }
}
