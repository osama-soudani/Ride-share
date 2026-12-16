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
  templateUrl: './ride-request-list-page.html',
  styleUrl: './ride-request-list-page.css',
  selector: 'app-ride-request-list-page',
  imports: [
    DatePipe, DecimalPipe, FormsModule, RouterLink,
    MatCardModule, MatTableModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule,
  ],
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
