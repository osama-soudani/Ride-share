import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { SIMPLE_ID_PATTERN } from '../../models/payment.model';

@Component({
  selector: 'app-create-ride-fee-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  template: `
    <h2 mat-dialog-title>Frais de création de course (50 RC)</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-dialog-content class="form-grid" style="min-width: 420px">
        <mat-form-field appearance="outline">
          <mat-label>Driver ID</mat-label>
          <input matInput formControlName="driverId" />
          @if (form.controls.driverId.hasError('pattern')) { <mat-error>ID invalide (3-36 car. alphanum)</mat-error> }
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Ride ID</mat-label>
          <input matInput formControlName="rideId" />
          @if (form.controls.rideId.hasError('pattern')) { <mat-error>ID invalide (3-36 car. alphanum)</mat-error> }
        </mat-form-field>
        <p class="hint">Frais forfaitaire : 50 RC</p>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" (click)="ref.close()">Annuler</button>
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Prélever</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class CreateRideFeeDialog {
  protected data = inject<{ driverId?: string }>(MAT_DIALOG_DATA, { optional: true }) ?? {};
  protected ref = inject(MatDialogRef<CreateRideFeeDialog, { driverId: string; rideId: string }>);
  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    driverId: [this.data.driverId ?? '', [Validators.required, Validators.pattern(SIMPLE_ID_PATTERN)]],
    rideId: ['', [Validators.required, Validators.pattern(SIMPLE_ID_PATTERN)]],
  });

  submit(): void {
    if (!this.form.invalid) this.ref.close(this.form.getRawValue());
  }
}
