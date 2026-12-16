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
  templateUrl: './signalement-list-page.html',
  styleUrl: './signalement-list-page.css',
  selector: 'app-signalement-list-page',
  imports: [
    DatePipe, FormsModule, MatCardModule, MatTableModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule,
  ],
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
