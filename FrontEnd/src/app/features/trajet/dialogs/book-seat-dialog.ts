import { DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { OffreTrajet } from '../models/offre-trajet.model';

export interface BookSeatResult {
  nombre: number;
  passengerId: number;
}

@Component({
  selector: 'app-book-seat-dialog',
  imports: [DecimalPipe, FormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule],
  template: `
    <h2 mat-dialog-title>🎫 Réserver une place</h2>
    <mat-dialog-content>
      <p>
        <strong>{{ data.offre.origine.adresse || 'Départ' }}</strong>
        → <strong>{{ data.offre.destination.adresse || 'Arrivée' }}</strong>
      </p>
      <p>Prix par place : <strong>{{ data.offre.prixParPlace | number }} RC</strong></p>
      <p>Places disponibles : <strong>{{ data.offre.placesDisponibles }}</strong></p>

      <mat-form-field appearance="outline" style="width:100%; margin-top:8px">
        <mat-label>Mon ID passager</mat-label>
        <input matInput type="number" [(ngModel)]="passengerId" placeholder="ex: 20" />
        <mat-hint>Utilisé pour créer votre conversation avec le chauffeur</mat-hint>
      </mat-form-field>

      <mat-form-field appearance="outline" style="width:100%; margin-top:8px">
        <mat-label>Nombre de places</mat-label>
        <input matInput type="number" [(ngModel)]="nombre" [max]="data.offre.placesDisponibles" min="1" />
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="ref.close(null)">Annuler</button>
      <button mat-flat-button color="primary"
              [disabled]="!passengerId || passengerId <= 0 || nombre < 1"
              (click)="confirm()">
        <mat-icon>event_seat</mat-icon> Réserver
      </button>
    </mat-dialog-actions>
  `,
})
export class BookSeatDialog {
  protected data   = inject<{ offre: OffreTrajet }>(MAT_DIALOG_DATA);
  protected ref    = inject(MatDialogRef<BookSeatDialog, BookSeatResult | null>);
  passengerId = 20; // demo default
  nombre = 1;

  confirm(): void {
    this.ref.close({ nombre: this.nombre, passengerId: this.passengerId });
  }
}
