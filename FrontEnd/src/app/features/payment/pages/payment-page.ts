import { DatePipe, DecimalPipe } from '@angular/common';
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
import { MatTabsModule } from '@angular/material/tabs';
import { AuthService, ROLES } from '../../../core/auth/auth.service';
import { emptyPage, Page } from '../../../core/models/page.model';
import { apiErrorMessage } from '../../../core/utils/api-error';
import { ConfirmDialog } from '../../../shared/confirm-dialog/confirm-dialog';
import { Solde, Transaction } from '../models/payment.model';
import { PaymentService } from '../services/payment.service';
import { CommissionDialog, RechargeDialog, SoldeDialog } from '../dialogs/payment-dialogs';

@Component({
  selector: 'app-payment-page',
  imports: [
    DatePipe, DecimalPipe, FormsModule, MatCardModule, MatTableModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatPaginatorModule, MatProgressSpinnerModule, MatTabsModule,
  ],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Paiements & soldes</h1>
        <div class="actions-cell">
          <button mat-flat-button color="primary" (click)="creerSolde()"><mat-icon>add</mat-icon> Créer un solde</button>
          <button mat-stroked-button (click)="recharger()"><mat-icon>savings</mat-icon> Recharger</button>
          @if (isAdmin()) {
            <button mat-stroked-button color="warn" (click)="commission()"><mat-icon>percent</mat-icon> Commission</button>
          }
        </div>
      </div>
      @if (erreur()) { <mat-error class="error-banner">{{ erreur() }}</mat-error> }
      <p class="hint">Astuce chauffeur : votre <code>driverId</code> est le <code>sub</code> de votre JWT Keycloak — il est pré-rempli ci-dessous si vous êtes connecté.</p>

      <mat-tab-group>
        <mat-tab label="Soldes">
          <mat-card appearance="outlined" style="margin-top:16px">
            @if (chargement()) { <mat-progress-spinner mode="indeterminate" style="margin:16px" /> }
            <table mat-table [dataSource]="soldes().content" class="full-width">
              <ng-container matColumnDef="driver">
                <th mat-header-cell *matHeaderCellDef>Chauffeur (driverId)</th>
                <td mat-cell *matCellDef="let s"><code>{{ s.driverId }}</code></td>
              </ng-container>
              <ng-container matColumnDef="montant">
                <th mat-header-cell *matHeaderCellDef>Solde (TND)</th>
                <td mat-cell *matCellDef="let s">{{ s.montant | number: '1.2-2' }}</td>
              </ng-container>
              <ng-container matColumnDef="dateMaj">
                <th mat-header-cell *matHeaderCellDef>Mis à jour le</th>
                <td mat-cell *matCellDef="let s">{{ s.dateMaj | date: 'dd/MM/yyyy HH:mm' }}</td>
              </ng-container>
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Actions</th>
                <td mat-cell *matCellDef="let s">
                  <div class="actions-cell">
                    <button mat-stroked-button (click)="consulter(s.driverId)">Consulter</button>
                    <button mat-stroked-button (click)="modifierSolde(s)">Modifier</button>
                    <button mat-stroked-button color="warn" (click)="supprimerSolde(s)">Supprimer</button>
                  </div>
                </td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="soldeColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: soldeColumns"></tr>
              <tr class="mat-row" *matNoDataRow><td class="mat-cell" colspan="4" style="text-align:center; padding:16px">Aucun solde.</td></tr>
            </table>
            <mat-paginator [length]="soldes().totalElements" [pageSize]="soldes().size" [pageIndex]="soldes().number"
                           [pageSizeOptions]="[5, 10, 25]" (page)="onPage($event)" showFirstLastButtons />
          </mat-card>
        </mat-tab>

        <mat-tab label="Historique (par chauffeur)">
          <mat-card appearance="outlined" style="margin-top:16px">
            <mat-card-content>
              <div class="filters">
                <mat-form-field appearance="outline" style="min-width:340px">
                  <mat-label>driverId (UUID)</mat-label>
                  <input matInput [(ngModel)]="historyDriverId" />
                </mat-form-field>
                <button mat-stroked-button (click)="chargerHistorique()"><mat-icon>history</mat-icon> Charger l’historique</button>
                <button mat-stroked-button (click)="consulter(historyDriverId)"><mat-icon>account_balance_wallet</mat-icon> Voir le solde</button>
              </div>
              @if (soldeSeul(); as s) {
                <p>Solde de <code>{{ s.driverId }}</code> : <strong>{{ s.montant | number: '1.2-2' }} TND</strong> (maj le {{ s.dateMaj | date: 'dd/MM/yyyy HH:mm' }})</p>
              }
              <table mat-table [dataSource]="historique()" class="full-width">
                <ng-container matColumnDef="type">
                  <th mat-header-cell *matHeaderCellDef>Type</th>
                  <td mat-cell *matCellDef="let t"><span class="badge" [class]="t.type">{{ t.type }}</span></td>
                </ng-container>
                <ng-container matColumnDef="montant">
                  <th mat-header-cell *matHeaderCellDef>Montant (TND)</th>
                  <td mat-cell *matCellDef="let t">{{ t.montant | number: '1.2-2' }}</td>
                </ng-container>
                <ng-container matColumnDef="course">
                  <th mat-header-cell *matHeaderCellDef>Course</th>
                  <td mat-cell *matCellDef="let t"><code>{{ t.courseId || '—' }}</code></td>
                </ng-container>
                <ng-container matColumnDef="date">
                  <th mat-header-cell *matHeaderCellDef>Date</th>
                  <td mat-cell *matCellDef="let t">{{ t.date | date: 'dd/MM/yyyy HH:mm' }}</td>
                </ng-container>
                <tr mat-header-row *matHeaderRowDef="historyColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: historyColumns"></tr>
                <tr class="mat-row" *matNoDataRow><td class="mat-cell" colspan="4" style="text-align:center; padding:16px">Aucune transaction.</td></tr>
              </table>
            </mat-card-content>
          </mat-card>
        </mat-tab>
      </mat-tab-group>
    </div>
  `,
})
export class PaymentPage implements OnInit {
  private service = inject(PaymentService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);
  protected auth = inject(AuthService);

  soldes = signal<Page<Solde>>(emptyPage());
  historique = signal<Transaction[]>([]);
  soldeSeul = signal<Solde | null>(null);
  erreur = signal('');
  chargement = signal(false);
  soldeColumns = ['driver', 'montant', 'dateMaj', 'actions'];
  historyColumns = ['type', 'montant', 'course', 'date'];
  historyDriverId = '';
  private pageIndex = 0;
  private pageSize = 10;

  ngOnInit(): void {
    this.historyDriverId = this.auth.userId();
    this.chargerSoldes();
    if (this.historyDriverId) this.chargerHistorique(true);
  }

  isAdmin(): boolean { return this.auth.hasRole(ROLES.ADMIN); }

  chargerSoldes(): void {
    this.chargement.set(true);
    this.service.listerSoldes(this.pageIndex, this.pageSize).subscribe({
      next: (p) => { this.soldes.set(p); this.erreur.set(''); this.chargement.set(false); },
      error: (e) => { this.erreur.set(apiErrorMessage(e)); this.chargement.set(false); },
    });
  }

  onPage(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.chargerSoldes();
  }

  consulter(driverId: string): void {
    if (!driverId?.trim()) { this.erreur.set('driverId requis.'); return; }
    this.service.consulterSolde(driverId.trim()).subscribe({
      next: (s) => { this.soldeSeul.set(s); this.erreur.set(''); },
      error: (e) => this.erreur.set(apiErrorMessage(e)),
    });
  }

  chargerHistorique(silent = false): void {
    if (!this.historyDriverId?.trim()) { if (!silent) this.erreur.set('driverId requis.'); return; }
    this.service.historique(this.historyDriverId.trim()).subscribe({
      next: (txs) => { this.historique.set(txs); this.erreur.set(''); },
      error: (e) => this.erreur.set(apiErrorMessage(e)),
    });
  }

  creerSolde(): void {
    this.dialog.open(SoldeDialog, { data: { mode: 'create', initial: { driverId: this.auth.userId(), montant: 0 } } }).afterClosed()
      .subscribe((req) => {
        if (!req) return;
        this.service.creerSolde(req).subscribe({
          next: () => { this.snack.open('Solde créé', undefined, { duration: 2500 }); this.chargerSoldes(); },
          error: (e) => this.erreur.set(apiErrorMessage(e)),
        });
      });
  }

  modifierSolde(s: Solde): void {
    this.dialog.open(SoldeDialog, { data: { mode: 'edit', initial: s } }).afterClosed().subscribe((req) => {
      if (!req) return;
      this.service.modifierSolde(req.driverId, { montant: req.montant }).subscribe({
        next: () => this.chargerSoldes(),
        error: (e) => this.erreur.set(apiErrorMessage(e)),
      });
    });
  }

  supprimerSolde(s: Solde): void {
    this.dialog.open(ConfirmDialog, { data: { title: 'Supprimer le solde', message: `Supprimer le solde de ${s.driverId} ?`, confirmLabel: 'Supprimer' } })
      .afterClosed().subscribe((ok) => {
        if (!ok) return;
        this.service.supprimerSolde(s.driverId).subscribe({
          next: () => this.chargerSoldes(),
          error: (e) => this.erreur.set(apiErrorMessage(e)),
        });
      });
  }

  recharger(): void {
    this.dialog.open(RechargeDialog, { data: { driverId: this.historyDriverId || this.auth.userId() } }).afterClosed()
      .subscribe((req) => {
        if (!req) return;
        this.service.recharger(req).subscribe({
          next: () => { this.snack.open('Recharge effectuée', undefined, { duration: 2500 }); this.chargerSoldes(); this.chargerHistorique(true); },
          error: (e) => this.erreur.set(apiErrorMessage(e)),
        });
      });
  }

  commission(): void {
    this.dialog.open(CommissionDialog).afterClosed().subscribe((req) => {
      if (!req) return;
      this.service.preleverCommission(req).subscribe({
        next: () => { this.snack.open('Commission prélevée', undefined, { duration: 2500 }); this.chargerSoldes(); },
        error: (e) => this.erreur.set(apiErrorMessage(e)),
      });
    });
  }
}
