package tn.esprit.autoloc.chatservice.dto;

import tn.esprit.autoloc.chatservice.Entities.Message;

import java.time.LocalDateTime;

/** Read-only view of a Message — never exposes the JPA entity directly. */
public class MessageResponse {

    private Long id;
    private Long conversationId;
    private Long senderId;
    private String content;
    private LocalDateTime sentAt;
    private boolean read;

    public MessageResponse() {}

    /** Factory method: maps entity → DTO. */
    public static MessageResponse from(Message m) {
        MessageResponse dto = new MessageResponse();
        dto.id = m.getId();
        dto.conversationId = m.getConversation() != null
                ? m.getConversation().getId() : null;
        dto.senderId = m.getSenderId();
        dto.content = m.getContent();
        dto.sentAt = m.getSentAt();
        dto.read = m.isRead();
        return dto;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getConversationId() { return conversationId; }
    public void setConversationId(Long conversationId) { this.conversationId = conversationId; }

    public Long getSenderId() { return senderId; }
    public void setSenderId(Long senderId) { this.senderId = senderId; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public LocalDateTime getSentAt() { return sentAt; }
    public void setSentAt(LocalDateTime sentAt) { this.sentAt = sentAt; }

    public boolean isRead() { return read; }
    public void setRead(boolean read) { this.read = read; }
}
