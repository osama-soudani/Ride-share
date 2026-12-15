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
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { apiErrorMessage } from '../../../core/utils/api-error';
import { ConfirmDialog } from '../../../shared/confirm-dialog/confirm-dialog';
import { DemandeSOS } from '../models/sos.model';
import { SosService } from '../services/sos.service';
import { DemandeDetailDialog, DemandeSosDialog } from '../dialogs/sos-dialogs';

@Component({
  selector: 'app-demande-sos-list-page',
  imports: [
    DatePipe, FormsModule, MatCardModule, MatTableModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule,
  ],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Demandes SOS</h1>
        <button mat-flat-button color="primary" (click)="creer()"><mat-icon>add</mat-icon> Nouvelle demande SOS</button>
      </div>
      @if (erreur()) { <mat-error class="error-banner">{{ erreur() }}</mat-error> }
      <div class="filters">
        <mat-form-field appearance="outline">
          <mat-label>Filtrer par ID chauffeur</mat-label>
          <input matInput [(ngModel)]="idChauffeur" (keyup.enter)="charger(true)" />
        </mat-form-field>
        <button mat-stroked-button (click)="charger(true)"><mat-icon>filter_alt</mat-icon> Filtrer</button>
        <button mat-stroked-button (click)="idChauffeur=''; charger()"><mat-icon>refresh</mat-icon> Tout afficher</button>
      </div>
      <mat-card appearance="outlined">
        @if (chargement()) { <mat-progress-spinner mode="indeterminate" style="margin:16px" /> }
        <table mat-table [dataSource]="demandes()" class="full-width">
          <ng-container matColumnDef="id">
            <th mat-header-cell *matHeaderCellDef>#</th>
            <td mat-cell *matCellDef="let d">{{ d.id }}</td>
          </ng-container>
          <ng-container matColumnDef="panne">
            <th mat-header-cell *matHeaderCellDef>Panne / Urgence</th>
            <td mat-cell *matCellDef="let d">{{ d.typePanne }} · <span class="badge" [class]="d.niveauUrgence">{{ d.niveauUrgence }}</span></td>
          </ng-container>
          <ng-container matColumnDef="chauffeur">
            <th mat-header-cell *matHeaderCellDef>Chauffeur</th>
            <td mat-cell *matCellDef="let d"><code>{{ d.idChauffeur }}</code></td>
          </ng-container>
          <ng-container matColumnDef="statut">
            <th mat-header-cell *matHeaderCellDef>Statut</th>
            <td mat-cell *matCellDef="let d"><span class="badge" [class]="d.statut">{{ d.statut }}</span></td>
          </ng-container>
          <ng-container matColumnDef="mecanicien">
            <th mat-header-cell *matHeaderCellDef>Mécanicien</th>
            <td mat-cell *matCellDef="let d">{{ d.idMecanicien ? '#' + d.idMecanicien : '—' }}</td>
          </ng-container>
          <ng-container matColumnDef="cout">
            <th mat-header-cell *matHeaderCellDef>Coût estimé</th>
            <td mat-cell *matCellDef="let d">{{ d.coutEstime ? d.coutEstime + ' TND' : '—' }}</td>
          </ng-container>
          <ng-container matColumnDef="date">
            <th mat-header-cell *matHeaderCellDef>Créée le</th>
            <td mat-cell *matCellDef="let d">{{ d.dateCreation | date: 'dd/MM/yyyy HH:mm' }}</td>
          </ng-container>
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let d">
              <div class="actions-cell">
                <button mat-stroked-button (click)="details(d)">Détails / dispatch</button>
                <button mat-stroked-button (click)="modifier(d)">Modifier</button>
                <button mat-stroked-button color="warn" (click)="supprimer(d)">Supprimer</button>
              </div>
            </td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns"></tr>
          <tr class="mat-row" *matNoDataRow><td class="mat-cell" colspan="8" style="text-align:center; padding:16px">Aucune demande SOS.</td></tr>
        </table>
      </mat-card>
    </div>
  `,
})
export class DemandeSosListPage implements OnInit {
  private sos = inject(SosService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  demandes = signal<DemandeSOS[]>([]);
  erreur = signal('');
  chargement = signal(false);
  columns = ['id', 'panne', 'chauffeur', 'statut', 'mecanicien', 'cout', 'date', 'actions'];
  idChauffeur = '';

  ngOnInit(): void { this.charger(); }

  charger(parChauffeur = false): void {
    this.chargement.set(true);
    const call = parChauffeur && this.idChauffeur.trim()
      ? this.sos.demandesParChauffeur(this.idChauffeur.trim())
      : this.sos.listerDemandes();
    call.subscribe({
      next: (data) => { this.demandes.set(data); this.erreur.set(''); this.chargement.set(false); },
      error: (e) => { this.erreur.set(apiErrorMessage(e)); this.chargement.set(false); },
    });
  }

  creer(): void {
    this.dialog.open(DemandeSosDialog, { data: { mode: 'create' } }).afterClosed().subscribe((req) => {
      if (!req) return;
      this.sos.creerDemande(req).subscribe({
        next: () => { this.snack.open('Demande SOS créée', undefined, { duration: 2500 }); this.charger(!!this.idChauffeur.trim()); },
        error: (e) => this.erreur.set(apiErrorMessage(e)),
      });
    });
  }

  modifier(d: DemandeSOS): void {
    this.dialog.open(DemandeSosDialog, { data: { mode: 'edit', initial: d } }).afterClosed().subscribe((req) => {
      if (!req) return;
      this.sos.modifierDemande(d.id, req).subscribe({
        next: () => this.charger(!!this.idChauffeur.trim()),
        error: (e) => this.erreur.set(apiErrorMessage(e)),
      });
    });
  }

  details(d: DemandeSOS): void {
    this.dialog.open(DemandeDetailDialog, { data: { demande: d }, width: '760px' }).afterClosed()
      .subscribe((r) => { if (r) this.charger(!!this.idChauffeur.trim()); });
  }

  supprimer(d: DemandeSOS): void {
    this.dialog.open(ConfirmDialog, { data: { title: 'Supprimer la demande SOS', message: `Supprimer la demande #${d.id} ?`, confirmLabel: 'Supprimer' } })
      .afterClosed().subscribe((ok) => {
        if (!ok) return;
        this.sos.supprimerDemande(d.id).subscribe({
          next: () => this.charger(!!this.idChauffeur.trim()),
          error: (e) => this.erreur.set(apiErrorMessage(e)),
        });
      });
  }
}
