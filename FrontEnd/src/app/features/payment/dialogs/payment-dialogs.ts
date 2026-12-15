import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { UUID_PATTERN } from '../models/payment.model';

@Component({
  selector: 'app-solde-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  template: `
    <h2 mat-dialog-title>{{ data.mode === 'create' ? 'Créer un solde' : 'Modifier le solde' }}</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-dialog-content class="form-grid" style="min-width: 420px">
        <mat-form-field appearance="outline">
          <mat-label>driverId (UUID = sub Keycloak du chauffeur)</mat-label>
          <input matInput formControlName="driverId" [readOnly]="data.mode === 'edit'" />
          @if (form.controls.driverId.hasError('pattern')) { <mat-error>UUID invalide</mat-error> }
          @if (data.mode === 'edit') {
            <mat-hint>SoldeResponse n’expose pas l’id du solde : cet id est utilisé comme <code>soldeId</code>.</mat-hint>
          }
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Montant (TND)</mat-label>
          <input matInput type="number" step="0.01" min="0" formControlName="montant" />
        </mat-form-field>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" (click)="ref.close()">Annuler</button>
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Enregistrer</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class SoldeDialog {
  protected data = inject<{ mode: 'create' | 'edit'; initial?: { driverId: string; montant: number } }>(MAT_DIALOG_DATA);
  protected ref = inject(MatDialogRef<SoldeDialog, { driverId: string; montant: number }>);
  private fb = inject(FormBuilder);
  form = this.fb.nonNullable.group({
    driverId: ['', [Validators.required, Validators.pattern(UUID_PATTERN)]],
    montant: [0, [Validators.required, Validators.min(0)]],
  });
  constructor() { if (this.data.initial) this.form.patchValue(this.data.initial); }
  submit(): void { if (!this.form.invalid) this.ref.close(this.form.getRawValue()); }
}

@Component({
  selector: 'app-recharge-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  template: `
    <h2 mat-dialog-title>Recharger un solde</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-dialog-content class="form-grid" style="min-width: 420px">
        <mat-form-field appearance="outline">
          <mat-label>driverId (UUID)</mat-label>
          <input matInput formControlName="driverId" />
          @if (form.controls.driverId.hasError('pattern')) { <mat-error>UUID invalide</mat-error> }
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Montant (TND)</mat-label>
          <input matInput type="number" step="0.01" min="0.01" formControlName="montant" />
        </mat-form-field>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" (click)="ref.close()">Annuler</button>
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Recharger</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class RechargeDialog {
  protected data = inject<{ driverId?: string }>(MAT_DIALOG_DATA, { optional: true }) ?? {};
  protected ref = inject(MatDialogRef<RechargeDialog, { driverId: string; montant: number }>);
  private fb = inject(FormBuilder);
  form = this.fb.nonNullable.group({
    driverId: [this.data.driverId ?? '', [Validators.required, Validators.pattern(UUID_PATTERN)]],
    montant: [0, [Validators.required, Validators.min(0.01)]],
  });
  submit(): void { if (!this.form.invalid) this.ref.close(this.form.getRawValue()); }
}

@Component({
  selector: 'app-commission-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  template: `
    <h2 mat-dialog-title>Prélever la commission (admin)</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-dialog-content class="form-grid" style="min-width: 420px">
        <p class="hint">Réservé aux rôles ADMIN / service interne côté backend.</p>
        <mat-form-field appearance="outline">
          <mat-label>driverId (UUID)</mat-label>
          <input matInput formControlName="driverId" />
          @if (form.controls.driverId.hasError('pattern')) { <mat-error>UUID invalide</mat-error> }
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>courseId (UUID)</mat-label>
          <input matInput formControlName="courseId" />
          @if (form.controls.courseId.hasError('pattern')) { <mat-error>UUID invalide</mat-error> }
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Montant de la course (TND)</mat-label>
          <input matInput type="number" step="0.01" min="0.01" formControlName="montantCourse" />
        </mat-form-field>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" (click)="ref.close()">Annuler</button>
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Prélever</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class CommissionDialog {
  protected ref = inject(MatDialogRef<CommissionDialog, { driverId: string; courseId: string; montantCourse: number }>);
  private fb = inject(FormBuilder);
  form = this.fb.nonNullable.group({
    driverId: ['', [Validators.required, Validators.pattern(UUID_PATTERN)]],
    courseId: ['', [Validators.required, Validators.pattern(UUID_PATTERN)]],
    montantCourse: [0, [Validators.required, Validators.min(0.01)]],
  });
  submit(): void { if (!this.form.invalid) this.ref.close(this.form.getRawValue()); }
}
