import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { SIMPLE_ID_PATTERN } from '../models/payment.model';

@Component({
  templateUrl: './commission-dialog.html',
  styleUrl: './commission-dialog.css',
  selector: 'app-commission-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule],
})
export class CommissionDialog {
  protected ref = inject(MatDialogRef<CommissionDialog, { driverId: string; courseId: string; montantCourse: number }>);
  private fb = inject(FormBuilder);
  form = this.fb.nonNullable.group({
    driverId: ['', [Validators.required, Validators.pattern(SIMPLE_ID_PATTERN)]],
    courseId: ['', [Validators.required, Validators.pattern(SIMPLE_ID_PATTERN)]],
    montantCourse: [0, [Validators.required, Validators.min(0.01)]],
  });
  submit(): void { if (!this.form.invalid) this.ref.close(this.form.getRawValue()); }
}
