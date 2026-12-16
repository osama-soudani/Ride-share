import { DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { apiErrorMessage } from '../../../core/utils/api-error';
import { SosService } from '../services/sos.service';
import { splitPieces, toIso } from './sos-form-utils';
import { DemandeSOS } from '../models/sos.model';

/* ---------------- Détail demande SOS : dispatch, ML, clôture ---------------- */
@Component({
  templateUrl: './demande-detail-dialog.html',
  styleUrl: './demande-detail-dialog.css',
  selector: 'app-demande-detail-dialog',
  imports: [DecimalPipe, ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule],
})
export class DemandeDetailDialog {
  protected data = inject<{ demande: DemandeSOS }>(MAT_DIALOG_DATA);
  protected d = this.data.demande;
  protected ref = inject(MatDialogRef<DemandeDetailDialog, string>);
  private sos = inject(SosService);
  private fb = inject(FormBuilder);
  protected candidats = signal<any[]>([]);
  protected prochesCharges = signal(false);
  protected estimation = signal<any>(null);
  protected erreur = signal('');

  terminerForm = this.fb.nonNullable.group({
    diagnostic: ['', [Validators.required, Validators.maxLength(2000)]],
    pieces: [''],
    dureeMinutes: [30, [Validators.required, Validators.min(1)]],
    coutFinal: [0, [Validators.required, Validators.min(0)]],
    dateDebut: ['', Validators.required],
    dateFin: ['', Validators.required],
  });

  chargerProches(): void {
    this.sos.mecaniciensProches(this.d.id).subscribe({
      next: (cs) => { this.candidats.set(cs); this.prochesCharges.set(true); this.erreur.set(''); },
      error: (e) => this.erreur.set(apiErrorMessage(e)),
    });
  }

  assigner(idMecanicien: number | null): void {
    this.sos.assigner(this.d.id, idMecanicien).subscribe({
      next: (updated) => { this.d = updated; this.ref.close('refresh'); },
      error: (e) => this.erreur.set(apiErrorMessage(e)),
    });
  }

  estimer(): void {
    this.sos.estimer(this.d.id).subscribe({
      next: (est) => this.estimation.set(est),
      error: (e) => this.erreur.set(apiErrorMessage(e)),
    });
  }

  annuler(): void {
    this.sos.annuler(this.d.id).subscribe({
      next: () => this.ref.close('refresh'),
      error: (e) => this.erreur.set(apiErrorMessage(e)),
    });
  }

  terminer(): void {
    if (this.terminerForm.invalid) return;
    const v = this.terminerForm.getRawValue();
    this.sos.terminer(this.d.id, {
      diagnostic: v.diagnostic, piecesRemplacees: splitPieces(v.pieces), dureeMinutes: v.dureeMinutes,
      coutFinal: v.coutFinal, dateDebut: toIso(v.dateDebut), dateFin: toIso(v.dateFin),
    }).subscribe({
      next: () => this.ref.close('refresh'),
      error: (e) => this.erreur.set(apiErrorMessage(e)),
    });
  }
}
