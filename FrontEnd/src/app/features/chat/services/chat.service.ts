import { HttpClient } from '@angular/common/http';
import { inject, Injectable, OnDestroy } from '@angular/core';
import { Client, IMessage, StompSubscription } from '@stomp/stompjs';
import { Observable, Subject } from 'rxjs';
import SockJS from 'sockjs-client';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../core/auth/auth.service';
import {
  Conversation, ConversationRequest,
  Message, MessageRequest, UnreadCount,
} from '../models/chat.model';

/**
 * ChatService — handles both REST (conversations + messages) and
 * WebSocket/STOMP (real-time delivery).
 *
 * REST and WebSocket base URLs are configured in the environment.
 * WebSocket connects directly to the Chat Service so SockJS
 * upgrade headers are not stripped by the proxy.
 * When running behind the Gateway, point environment.wsUrl at the Gateway.
 */
@Injectable({ providedIn: 'root' })
export class ChatService implements OnDestroy {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  private readonly base = `${environment.apiUrl}/api`;
  /** Direct connection to the Chat Service for WebSocket (bypasses Angular proxy). */
  private readonly wsBase = environment.wsUrl;

  /**
   * Numeric chat user ID used as senderId / participant filter.
   * Keycloak `sub` is a UUID (not numeric), so we fall back to a demo
   * override persisted in localStorage and settable from the conversation
   * list page. Numeric IDs provisioned later in Keycloak claims would be
   * picked up here automatically.
   */
  get myId(): number {
    const sub = Number(this.auth.userId());
    if (!isNaN(sub) && sub > 0) return sub;
    const stored = Number(localStorage.getItem('chatUserId'));
    return !isNaN(stored) && stored > 0 ? stored : 0;
  }

  set myId(value: number) {
    localStorage.setItem('chatUserId', String(value));
  }

  // ---- STOMP client ----
  private stompClient: Client | null = null;
  private activeSubscription: StompSubscription | null = null;
  private messageSubject = new Subject<Message>();

  // ================================================================
  // REST — Conversations
  // ================================================================

  createConversation(req: ConversationRequest): Observable<Conversation> {
    return this.http.post<Conversation>(`${this.base}/conversations`, req);
  }

  getConversation(id: number): Observable<Conversation> {
    return this.http.get<Conversation>(`${this.base}/conversations/${id}`);
  }

  getDriverConversations(driverId: number): Observable<Conversation[]> {
    return this.http.get<Conversation[]>(`${this.base}/conversations/driver/${driverId}`);
  }

  getPassengerConversations(passengerId: number): Observable<Conversation[]> {
    return this.http.get<Conversation[]>(`${this.base}/conversations/passenger/${passengerId}`);
  }

  // ================================================================
  // REST — Messages
  // ================================================================

  sendMessageRest(conversationId: number, req: MessageRequest): Observable<Message> {
    return this.http.post<Message>(`${this.base}/messages/conversation/${conversationId}`, req);
  }

  getMessages(conversationId: number): Observable<Message[]> {
    return this.http.get<Message[]>(`${this.base}/messages/conversation/${conversationId}`);
  }

  markAsRead(conversationId: number, userId: number): Observable<unknown> {
    return this.http.put(`${this.base}/messages/conversation/${conversationId}/read/${userId}`, {});
  }

  getUnreadCount(conversationId: number): Observable<UnreadCount> {
    return this.http.get<UnreadCount>(`${this.base}/messages/conversation/${conversationId}/unread/count`);
  }

  // ================================================================
  // WebSocket / STOMP
  // ================================================================

  /**
   * Connect to the STOMP broker and subscribe to a conversation topic.
   * Returns an Observable that emits every incoming Message.
   * Call disconnect() when leaving the page.
   */
  connectToConversation(conversationId: number): Observable<Message> {
    this.disconnect(); // clean up any previous connection

    this.stompClient = new Client({
      webSocketFactory: () => new SockJS(`${this.wsBase}/ws-sockjs`),
      reconnectDelay: 5000,
      onConnect: () => {
        this.activeSubscription = this.stompClient!.subscribe(
          `/topic/conversation/${conversationId}`,
          (frame: IMessage) => {
            try {
              const msg: Message = JSON.parse(frame.body);
              this.messageSubject.next(msg);
            } catch {
              console.error('[chat] Failed to parse WS message', frame.body);
            }
          },
        );
      },
      onStompError: (frame) => {
        console.error('[chat] STOMP error', frame);
      },
    });

    this.stompClient.activate();
    return this.messageSubject.asObservable();
  }

  /**
   * Send a message through the WebSocket broker.
   * The message is persisted by the server before being broadcast back.
   */
  sendMessageWs(conversationId: number, req: MessageRequest): void {
    if (!this.stompClient?.connected) {
      console.warn('[chat] STOMP not connected — falling back to REST');
      this.sendMessageRest(conversationId, req).subscribe();
      return;
    }
    this.stompClient.publish({
      destination: `/app/chat.send/${conversationId}`,
      body: JSON.stringify(req),
    });
  }

  /** Disconnect the STOMP client and clean up subscriptions. */
  disconnect(): void {
    this.activeSubscription?.unsubscribe();
    this.activeSubscription = null;
    if (this.stompClient?.active) {
      this.stompClient.deactivate();
    }
    this.stompClient = null;
  }

  ngOnDestroy(): void {
    this.disconnect();
    this.messageSubject.complete();
  }
}
