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
import { MecanicienDialog } from '../dialogs/mecanicien-dialog';

@Component({
  templateUrl: './mecanicien-list-page.html',
  styleUrl: './mecanicien-list-page.css',
  selector: 'app-mecanicien-list-page',
  imports: [DatePipe, MatCardModule, MatTableModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatChipsModule, MatFormFieldModule],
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
