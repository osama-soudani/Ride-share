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
import { DemandeDetailDialog } from '../dialogs/demande-detail-dialog';
import { DemandeSosDialog } from '../dialogs/demande-sos-dialog';

@Component({
  templateUrl: './demande-sos-list-page.html',
  styleUrl: './demande-sos-list-page.css',
  selector: 'app-demande-sos-list-page',
  imports: [
    DatePipe, FormsModule, MatCardModule, MatTableModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule,
  ],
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
