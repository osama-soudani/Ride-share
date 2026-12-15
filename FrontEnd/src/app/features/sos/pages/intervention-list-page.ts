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
import { InterventionDialog } from '../dialogs/intervention-dialog';

@Component({
  templateUrl: './intervention-list-page.html',
  styleUrl: './intervention-list-page.css',
  selector: 'app-intervention-list-page',
  imports: [
    DatePipe, DecimalPipe, FormsModule, MatCardModule, MatTableModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule,
  ],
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
