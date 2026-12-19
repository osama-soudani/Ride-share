package tn.esprit.autoloc.chatservice.controllers;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tn.esprit.autoloc.chatservice.Services.MessageService;
import tn.esprit.autoloc.chatservice.dto.MessageRequest;
import tn.esprit.autoloc.chatservice.dto.MessageResponse;
import tn.esprit.autoloc.chatservice.dto.MessageUpdateRequest;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/messages")
@CrossOrigin(origins = "*")   // Adjust to real frontend origin before production
public class MessageController {

    private final MessageService messageService;

    public MessageController(MessageService messageService) {
        this.messageService = messageService;
    }

    /**
     * POST /api/messages/conversation/{conversationId}
     * Send a message in a conversation.
     * senderId must be the driver or passenger of that conversation.
     */
    @PostMapping("/conversation/{conversationId}")
    public ResponseEntity<MessageResponse> send(
            @PathVariable Long conversationId,
            @Valid @RequestBody MessageRequest request) {
        MessageResponse response = MessageResponse.from(
                messageService.sendMessage(conversationId, request));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * GET /api/messages/conversation/{conversationId}
     * All messages in a conversation, oldest first.
     */
    @GetMapping("/conversation/{conversationId}")
    public ResponseEntity<List<MessageResponse>> getByConversation(
            @PathVariable Long conversationId) {
        List<MessageResponse> list = messageService
                .getConversationMessages(conversationId).stream()
                .map(MessageResponse::from)
                .collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    /**
     * GET /api/messages/user/{senderId}
     * All messages sent by a user across all conversations.
     */
    @GetMapping("/user/{senderId}")
    public ResponseEntity<List<MessageResponse>> getBySender(
            @PathVariable Long senderId) {
        List<MessageResponse> list = messageService
                .getUserMessages(senderId).stream()
                .map(MessageResponse::from)
                .collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    /**
     * PUT /api/messages/conversation/{conversationId}/read/{userId}
     * Mark all messages in this conversation as read for the given user.
     * Only the recipient (not the sender) marks messages as read.
     */
    @PutMapping("/conversation/{conversationId}/read/{userId}")
    public ResponseEntity<Map<String, Object>> markAsRead(
            @PathVariable Long conversationId,
            @PathVariable Long userId) {
        int updated = messageService.markMessagesAsRead(conversationId, userId);
        return ResponseEntity.ok(Map.of(
                "conversationId", conversationId,
                "userId", userId,
                "messagesMarkedAsRead", updated
        ));
    }

    /**
     * PUT /api/messages/{messageId}/content
     * Edit the content of a message. Only the original sender may edit.
     * Body: { requesterId, content }
     */
    @PutMapping("/{messageId}/content")
    public ResponseEntity<MessageResponse> update(
            @PathVariable Long messageId,
            @Valid @RequestBody MessageUpdateRequest request) {
        return ResponseEntity.ok(MessageResponse.from(
                messageService.updateMessage(messageId, request.getRequesterId(), request.getContent())));
    }

    /**
     * DELETE /api/messages/{messageId}?requesterId={userId}
     * Delete a message permanently. Only the original sender may delete.
     */
    @DeleteMapping("/{messageId}")
    public ResponseEntity<Void> delete(
            @PathVariable Long messageId,
            @RequestParam Long requesterId) {
        messageService.deleteMessage(messageId, requesterId);
        return ResponseEntity.noContent().build();
    }

    /**
     * GET /api/messages/conversation/{conversationId}/unread/count
     * Count of unread messages in a conversation.
     */
    @GetMapping("/conversation/{conversationId}/unread/count")
    public ResponseEntity<Map<String, Object>> countUnread(
            @PathVariable Long conversationId) {
        long count = messageService.countUnreadMessages(conversationId);
        return ResponseEntity.ok(Map.of(
                "conversationId", conversationId,
                "unreadCount", count
        ));
    }
}
