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
import { AuthService } from '../../../core/auth/auth.service';
import { emptyPage, Page } from '../../../core/models/page.model';
import { apiErrorMessage } from '../../../core/utils/api-error';
import { ConfirmDialog } from '../../../shared/confirm-dialog/confirm-dialog';
import {
  CanSeeRidesResponse, CommissionRequest, CreateRideFeeRequest, RechargeRequest,
  Solde, SoldeCreateRequest, SoldeUpdateRequest, Transaction,
} from '../models/payment.model';
import { PaymentService } from '../services/payment.service';
import { CommissionDialog } from '../dialogs/commission-dialog';
import { CreateRideFeeDialog } from '../dialogs/create-ride-fee-dialog/create-ride-fee-dialog';
import { RechargeDialog } from '../dialogs/recharge-dialog';
import { SoldeDialog } from '../dialogs/solde-dialog';

@Component({
  templateUrl: './payment-page.html',
  styleUrl: './payment-page.css',
  selector: 'app-payment-page',
  imports: [
    DecimalPipe, DatePipe, FormsModule, MatCardModule, MatTableModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatPaginatorModule, MatProgressSpinnerModule, MatTabsModule,
    CommissionDialog, CreateRideFeeDialog, RechargeDialog, SoldeDialog
  ],
})
export class PaymentPage implements OnInit {
  private service = inject(PaymentService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);
  protected auth = inject(AuthService);
  soldes = signal<Page<Solde>>(emptyPage());
  historique = signal<Transaction[]>([]);
  soldeSeul = signal<Solde | null>(null);
  peutVoir = signal<CanSeeRidesResponse | null>(null);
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
    if (this.historyDriverId) {
      this.chargerHistorique(true);
      this.verifierPeutVoir(this.historyDriverId);
    }
  }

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

  verifierPeutVoir(driverId: string): void {
    this.service.peutVoirLesCourses(driverId.trim()).subscribe({
      next: (r) => { this.peutVoir.set(r); },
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

  createRideFee(): void {
    this.dialog.open(CreateRideFeeDialog).afterClosed().subscribe((req) => {
      if (!req) return;
      this.service.preleverCreateRideFee(req).subscribe({
        next: () => { this.snack.open('Frais de création prélevés', undefined, { duration: 2500 }); this.chargerSoldes(); },
        error: (e) => this.erreur.set(apiErrorMessage(e)),
      });
    });
  }
}
