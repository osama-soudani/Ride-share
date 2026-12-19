import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { Router } from '@angular/router';
import { apiErrorMessage } from '../../../../core/utils/api-error';
import { ConfirmDialog } from '../../../../shared/confirm-dialog/confirm-dialog';
import { ChatService } from '../../services/chat.service';
import { Conversation } from '../../models/chat.model';

@Component({
  selector: 'app-conversation-list-page',
  templateUrl: './conversation-list-page.html',
  styleUrl: './conversation-list-page.css',
  imports: [
    DatePipe, FormsModule, ReactiveFormsModule,
    MatCardModule, MatTableModule, MatButtonModule, MatIconModule,
    MatDialogModule, MatFormFieldModule, MatInputModule, MatProgressSpinnerModule,
  ],
})
export class ConversationListPage implements OnInit {
  private chatService = inject(ChatService);
  private router      = inject(Router);
  private snack       = inject(MatSnackBar);
  private dialog      = inject(MatDialog);
  private fb          = inject(FormBuilder);

  conversations = signal<Conversation[]>([]);
  loading       = signal(false);
  error         = signal('');
  creating      = signal(false);
  showForm      = signal(false);
  myUserId      = 0;

  columns = ['id', 'rideId', 'partnerId', 'messages', 'createdAt', 'actions'];

  private get myId(): number {
    return this.chatService.myId;
  }

  createForm = this.fb.nonNullable.group({
    rideId:      [0, [Validators.required, Validators.min(1)]],
    driverId:    [0, [Validators.required, Validators.min(1)]],
    passengerId: [0, [Validators.required, Validators.min(1)]],
  });

  ngOnInit(): void {
    this.myUserId = this.chatService.myId;
    this.load();
  }

  applyMyUserId(): void {
    const n = Number(this.myUserId);
    if (isNaN(n) || n <= 0) {
      this.snack.open('ID invalide : entrez un nombre > 0', undefined, { duration: 3000 });
      return;
    }
    this.chatService.myId = n;
    this.snack.open(`ID utilisateur = ${n}`, undefined, { duration: 2500 });
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    const id = this.myId;

    this.chatService.getDriverConversations(id).subscribe({
      next: (driverConvs) => {
        this.chatService.getPassengerConversations(id).subscribe({
          next: (passengerConvs) => {
            const all = [...driverConvs, ...passengerConvs];
            const unique = all.filter((c, i, arr) => arr.findIndex(x => x.id === c.id) === i);
            unique.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            this.conversations.set(unique);
            this.loading.set(false);
          },
          error: () => { this.conversations.set(driverConvs); this.loading.set(false); },
        });
      },
      error: (e) => { this.error.set(apiErrorMessage(e)); this.loading.set(false); },
    });
  }

  partnerId(c: Conversation): number {
    return this.myId === c.driverId ? c.passengerId : c.driverId;
  }

  partnerRole(c: Conversation): string {
    return this.myId === c.driverId ? 'Passager' : 'Chauffeur';
  }

  openChat(c: Conversation): void {
    void this.router.navigate(['/chat', c.id]);
  }

  toggleForm(): void {
    this.showForm.set(!this.showForm());
    if (this.showForm()) {
      this.createForm.patchValue({ driverId: this.myId });
    }
  }

  submit(): void {
    if (this.createForm.invalid) return;
    this.creating.set(true);
    const v = this.createForm.getRawValue();
    this.chatService.createConversation({
      rideId:      v.rideId,
      driverId:    v.driverId,
      passengerId: v.passengerId,
    }).subscribe({
      next: (c) => {
        this.snack.open('Conversation créée', undefined, { duration: 2500 });
        this.creating.set(false);
        this.showForm.set(false);
        void this.router.navigate(['/chat', c.id]);
      },
      error: (e) => {
        this.error.set(apiErrorMessage(e));
        this.creating.set(false);
      },
    });
  }

  deleteConversation(c: Conversation): void {
    const ref = this.dialog.open(ConfirmDialog, {
      data: {
        title: 'Supprimer la conversation',
        message: `La conversation #${c.id} et tous ses messages seront supprimés définitivement. Cette action est irréversible.`,
        confirmLabel: 'Supprimer',
        cancelLabel: 'Annuler',
      },
    });
    ref.afterClosed().subscribe((confirmed) => {
      if (!confirmed) return;
      this.chatService.deleteConversation(c.id, this.myId).subscribe({
        next: () => {
          this.snack.open('Conversation supprimée', undefined, { duration: 2500 });
          this.load();
        },
        error: (e) => this.snack.open(apiErrorMessage(e), 'OK', { duration: 4000 }),
      });
    });
  }
}
