import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { emptyPage, Page } from '../../../core/models/page.model';
import { apiErrorMessage } from '../../../core/utils/api-error';
import { ConfirmDialog } from '../../../shared/confirm-dialog/confirm-dialog';
import { Evaluation } from '../models/rating.model';
import { RatingService } from '../services/rating.service';
import { EvaluationDialog } from '../dialogs/evaluation-dialog';

@Component({
  selector: 'app-evaluation-list-page',
  imports: [
    DatePipe, FormsModule, MatCardModule, MatTableModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatPaginatorModule, MatProgressSpinnerModule,
  ],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Évaluations</h1>
        <button mat-flat-button color="primary" (click)="creer()"><mat-icon>add</mat-icon> Nouvelle évaluation</button>
      </div>
      @if (erreur()) { <mat-error class="error-banner">{{ erreur() }}</mat-error> }

      <div class="filters">
        <mat-form-field appearance="outline">
          <mat-label>Filtrer par ID cible (ObjectId)</mat-label>
          <input matInput [(ngModel)]="idCible" (keyup.enter)="charger(true)" />
        </mat-form-field>
        <button mat-stroked-button (click)="charger(true)"><mat-icon>filter_alt</mat-icon> Filtrer</button>
        <button mat-stroked-button (click)="idCible=''; charger()"><mat-icon>refresh</mat-icon> Tout afficher</button>
        @if (moyenne(); as m) {
          <span class="hint">Moyenne de <code>{{ m.idCible }}</code> : <strong>{{ m.moyenne ?? '—' }} / 5</strong> ({{ m.nombre }} évaluation(s))</span>
        }
      </div>

      <mat-card appearance="outlined">
        @if (chargement()) { <mat-progress-spinner mode="indeterminate" style="margin:16px" /> }
        <table mat-table [dataSource]="page().content" class="full-width">
          <ng-container matColumnDef="note">
            <th mat-header-cell *matHeaderCellDef>Note</th>
            <td mat-cell *matCellDef="let e">{{ '★'.repeat(e.note) }}<span style="color:#ccc">{{ '★'.repeat(5 - e.note) }}</span></td>
          </ng-container>
          <ng-container matColumnDef="commentaire">
            <th mat-header-cell *matHeaderCellDef>Commentaire</th>
            <td mat-cell *matCellDef="let e">{{ e.commentaire || '—' }}</td>
          </ng-container>
          <ng-container matColumnDef="auteur">
            <th mat-header-cell *matHeaderCellDef>Auteur</th>
            <td mat-cell *matCellDef="let e"><code>{{ e.idAuteur }}</code></td>
          </ng-container>
          <ng-container matColumnDef="cible">
            <th mat-header-cell *matHeaderCellDef>Cible</th>
            <td mat-cell *matCellDef="let e"><code>{{ e.idCible }}</code></td>
          </ng-container>
          <ng-container matColumnDef="date">
            <th mat-header-cell *matHeaderCellDef>Date</th>
            <td mat-cell *matCellDef="let e">{{ e.date | date: 'dd/MM/yyyy HH:mm' }}</td>
          </ng-container>
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let e">
              <div class="actions-cell">
                <button mat-stroked-button (click)="modifier(e)">Modifier</button>
                <button mat-stroked-button color="warn" (click)="supprimer(e)">Supprimer</button>
              </div>
            </td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns"></tr>
          <tr class="mat-row" *matNoDataRow><td class="mat-cell" colspan="6" style="text-align:center; padding:16px">Aucune évaluation.</td></tr>
        </table>
        <mat-paginator [length]="page().totalElements" [pageSize]="page().size" [pageIndex]="page().number"
                       [pageSizeOptions]="[5, 10, 25]" (page)="onPage($event)" showFirstLastButtons />
      </mat-card>
    </div>
  `,
})
export class EvaluationListPage implements OnInit {
  private service = inject(RatingService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  page = signal<Page<Evaluation>>(emptyPage());
  erreur = signal('');
  chargement = signal(false);
  moyenne = signal<{ idCible: string; moyenne: number | null; nombre: number } | null>(null);
  columns = ['note', 'commentaire', 'auteur', 'cible', 'date', 'actions'];
  idCible = '';
  private pageIndex = 0;
  private pageSize = 10;

  ngOnInit(): void { this.charger(); }

  charger(parCible = false): void {
    this.chargement.set(true);
    const call = parCible && this.idCible.trim()
      ? this.service.evaluationsParCible(this.idCible.trim(), this.pageIndex, this.pageSize)
      : this.service.listerEvaluations(this.pageIndex, this.pageSize);
    call.subscribe({
      next: (p) => { this.page.set(p); this.erreur.set(''); this.chargement.set(false); },
      error: (e) => { this.erreur.set(apiErrorMessage(e)); this.chargement.set(false); },
    });
    if (parCible && this.idCible.trim()) {
      this.service.moyenne(this.idCible.trim()).subscribe({
        next: (m) => this.moyenne.set(m),
        error: () => this.moyenne.set(null),
      });
    } else {
      this.moyenne.set(null);
    }
  }

  onPage(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.charger(!!this.idCible.trim());
  }

  creer(): void {
    this.dialog.open(EvaluationDialog, { data: { mode: 'create' } }).afterClosed().subscribe((req) => {
      if (!req) return;
      this.service.creerEvaluation(req as any).subscribe({
        next: () => { this.snack.open('Évaluation créée', undefined, { duration: 2500 }); this.charger(!!this.idCible.trim()); },
        error: (e) => this.erreur.set(apiErrorMessage(e)),
      });
    });
  }

  modifier(e: Evaluation): void {
    this.dialog.open(EvaluationDialog, { data: { mode: 'edit', initial: e } }).afterClosed().subscribe((req) => {
      if (!req) return;
      this.service.modifierEvaluation(e.id, req as any).subscribe({
        next: () => this.charger(!!this.idCible.trim()),
        error: (err) => this.erreur.set(apiErrorMessage(err)),
      });
    });
  }

  supprimer(e: Evaluation): void {
    this.dialog.open(ConfirmDialog, { data: { title: 'Supprimer l’évaluation', message: 'Supprimer cette évaluation ?', confirmLabel: 'Supprimer' } })
      .afterClosed().subscribe((ok) => {
        if (!ok) return;
        this.service.supprimerEvaluation(e.id).subscribe({
          next: () => this.charger(!!this.idCible.trim()),
          error: (err) => this.erreur.set(apiErrorMessage(err)),
        });
      });
  }
}
