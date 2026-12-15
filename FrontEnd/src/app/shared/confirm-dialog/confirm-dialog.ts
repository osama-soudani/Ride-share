import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
}

@Component({
  templateUrl: './confirm-dialog.html',
  styleUrl: './confirm-dialog.css',
  selector: 'app-confirm-dialog',
  imports: [MatDialogModule, MatButtonModule],
})
export class ConfirmDialog {
  protected data = inject<ConfirmDialogData>(MAT_DIALOG_DATA);
  protected ref = inject(MatDialogRef<ConfirmDialog, boolean>);
}
