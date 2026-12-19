/** Mirrors ConversationResponse from the Spring backend. */
export interface Conversation {
  id: number;
  rideId: number;
  driverId: number;
  passengerId: number;
  createdAt: string;
  messageCount: number;
}

/** Mirrors ConversationRequest. */
export interface ConversationRequest {
  rideId: number;
  driverId: number;
  passengerId: number;
}

/** Mirrors MessageResponse from the Spring backend. */
export interface Message {
  id: number;
  conversationId: number;
  senderId: number;
  content: string;
  sentAt: string;
  read: boolean;
}

/** Mirrors MessageRequest — also used as the WebSocket payload. */
export interface MessageRequest {
  senderId: number;
  content: string;
}

/** Payload returned by the unread count endpoint. */
export interface UnreadCount {
  conversationId: number;
  unreadCount: number;
}

/** Payload for editing an existing message. */
export interface MessageUpdateRequest {
  requesterId: number;
  content: string;
}
