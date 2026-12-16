import { DatePipe } from '@angular/common';
import {
  AfterViewChecked,
  Component,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { apiErrorMessage } from '../../../../core/utils/api-error';
import { ConfirmDialog } from '../../../../shared/confirm-dialog/confirm-dialog';
import { ChatService } from '../../services/chat.service';
import { Conversation, Message } from '../../models/chat.model';

@Component({
  selector: 'app-chat-window-page',
  templateUrl: './chat-window-page.html',
  styleUrl: './chat-window-page.css',
  imports: [
    DatePipe, FormsModule,
    MatCardModule, MatButtonModule, MatIconModule,
    MatDialogModule, MatFormFieldModule, MatInputModule,
    MatProgressSpinnerModule, MatTooltipModule,
  ],
})
export class ChatWindowPage implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('messageList') private messageList!: ElementRef<HTMLElement>;

  private route       = inject(ActivatedRoute);
  private router      = inject(Router);
  private chatService = inject(ChatService);
  private snack       = inject(MatSnackBar);
  private dialog      = inject(MatDialog);

  conversation   = signal<Conversation | null>(null);
  messages       = signal<Message[]>([]);
  loading        = signal(false);
  sending        = signal(false);
  error          = signal('');
  newContent     = '';
  unreadCount    = signal(0);

  /** ID of the message currently being edited (null = not editing). */
  editingId      = signal<number | null>(null);
  editContent    = '';

  private wsSub?: Subscription;
  private shouldScroll = false;
  private conversationId!: number;

  get myId(): number {
    return this.chatService.myId;
  }

  ngOnInit(): void {
    this.conversationId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadConversation();
  }

  private loadConversation(): void {
    this.loading.set(true);
    this.chatService.getConversation(this.conversationId).subscribe({
      next: (c) => {
        this.conversation.set(c);
        this.loadMessages();
        this.connectWebSocket();
      },
      error: (e) => {
        this.error.set(apiErrorMessage(e));
        this.loading.set(false);
      },
    });
  }

  private loadMessages(): void {
    this.chatService.getMessages(this.conversationId).subscribe({
      next: (msgs) => {
        this.messages.set(msgs);
        this.loading.set(false);
        this.shouldScroll = true;
        this.markRead();
        this.refreshUnread();
      },
      error: (e) => {
        this.error.set(apiErrorMessage(e));
        this.loading.set(false);
      },
    });
  }

  private connectWebSocket(): void {
    this.wsSub = this.chatService
      .connectToConversation(this.conversationId)
      .subscribe((msg) => {
        const exists = this.messages().some((m) => m.id === msg.id);
        if (!exists) {
          this.messages.update((prev) => [...prev, msg]);
          this.shouldScroll = true;
        }
        if (msg.senderId !== this.myId) {
          this.markRead();
          this.refreshUnread();
        }
      });
  }

  send(): void {
    const content = this.newContent.trim();
    if (!content || this.sending()) return;

    this.sending.set(true);
    this.chatService.sendMessageWs(this.conversationId, {
      senderId: this.myId,
      content,
    });
    this.messages.update((prev) => [
      ...prev,
      {
        id: -Date.now(),
        conversationId: this.conversationId,
        senderId: this.myId,
        content,
        sentAt: new Date().toISOString(),
        read: false,
      },
    ]);
    this.newContent = '';
    this.sending.set(false);
    this.shouldScroll = true;
  }

  onEnter(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.send();
    }
  }

  private markRead(): void {
    if (!this.myId) return;
    this.chatService.markAsRead(this.conversationId, this.myId).subscribe();
  }

  private refreshUnread(): void {
    this.chatService.getUnreadCount(this.conversationId).subscribe({
      next: (r) => this.unreadCount.set(r.unreadCount),
      error: () => {},
    });
  }

  isMine(msg: Message): boolean {
    return msg.senderId === this.myId;
  }

  startEdit(msg: Message): void {
    this.editingId.set(msg.id);
    this.editContent = msg.content;
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.editContent = '';
  }

  saveEdit(msg: Message): void {
    const content = this.editContent.trim();
    if (!content) return;
    this.chatService.updateMessage(msg.id, this.myId, content).subscribe({
      next: (updated) => {
        this.messages.update((prev) =>
          prev.map((m) => (m.id === updated.id ? updated : m))
        );
        this.cancelEdit();
        this.snack.open('Message modifié', undefined, { duration: 2000 });
      },
      error: (e) => this.snack.open(apiErrorMessage(e), 'OK', { duration: 4000 }),
    });
  }

  deleteMsg(msg: Message): void {
    const ref = this.dialog.open(ConfirmDialog, {
      data: {
        title: 'Supprimer le message',
        message: 'Ce message sera supprimé définitivement. Cette action est irréversible.',
        confirmLabel: 'Supprimer',
        cancelLabel: 'Annuler',
      },
    });
    ref.afterClosed().subscribe((confirmed) => {
      if (!confirmed) return;
      this.chatService.deleteMessage(msg.id, this.myId).subscribe({
        next: () => {
          this.messages.update((prev) => prev.filter((m) => m.id !== msg.id));
          this.snack.open('Message supprimé', undefined, { duration: 2000 });
        },
        error: (e) => this.snack.open(apiErrorMessage(e), 'OK', { duration: 4000 }),
      });
    });
  }

  partnerLabel(): string {
    const c = this.conversation();
    if (!c) return '';
    return this.myId === c.driverId
      ? `Passager #${c.passengerId}`
      : `Chauffeur #${c.driverId}`;
  }

  back(): void {
    void this.router.navigate(['/chat']);
  }

  ngAfterViewChecked(): void {
    if (this.shouldScroll && this.messageList) {
      const el = this.messageList.nativeElement;
      el.scrollTop = el.scrollHeight;
      this.shouldScroll = false;
    }
  }

  ngOnDestroy(): void {
    this.wsSub?.unsubscribe();
    this.chatService.disconnect();
  }
}
