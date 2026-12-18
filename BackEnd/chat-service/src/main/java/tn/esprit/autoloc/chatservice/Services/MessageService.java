package tn.esprit.autoloc.chatservice.Services;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.esprit.autoloc.chatservice.Entities.Conversation;
import tn.esprit.autoloc.chatservice.Entities.Message;
import tn.esprit.autoloc.chatservice.Repository.ConversationRepository;
import tn.esprit.autoloc.chatservice.Repository.MessageRepository;
import tn.esprit.autoloc.chatservice.dto.MessageRequest;
import tn.esprit.autoloc.chatservice.exception.ResourceNotFoundException;
import tn.esprit.autoloc.chatservice.exception.UnauthorizedParticipantException;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class MessageService {

    private final MessageRepository messageRepository;
    private final ConversationRepository conversationRepository;

    public MessageService(MessageRepository messageRepository,
                          ConversationRepository conversationRepository) {
        this.messageRepository = messageRepository;
        this.conversationRepository = conversationRepository;
    }

    /**
     * Persist a new message in the given conversation.
     * Validates that the sender is either the driver or the passenger.
     */
    @Transactional
    public Message sendMessage(Long conversationId, MessageRequest request) {
        Conversation conversation = findConversation(conversationId);
        validateParticipant(conversation, request.getSenderId(), "send a message");

        Message message = new Message();
        message.setSenderId(request.getSenderId());
        message.setContent(request.getContent());
        message.setConversation(conversation);

        return messageRepository.save(message);
    }

    /** All messages in a conversation, ordered by sentAt ascending. */
    public List<Message> getConversationMessages(Long conversationId) {
        // Verify the conversation exists first
        findConversation(conversationId);
        return messageRepository.findByConversation_IdOrderBySentAtAsc(conversationId);
    }

    /** All messages sent by a specific user across all conversations. */
    public List<Message> getUserMessages(Long senderId) {
        return messageRepository.findBySenderId(senderId);
    }

    /**
     * Edit the content of a message.
     * Only the original sender may edit.
     */
    @Transactional
    public Message updateMessage(Long messageId, Long requesterId, String newContent) {
        Message message = messageRepository.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("Message " + messageId + " not found"));
        if (!message.getSenderId().equals(requesterId)) {
            throw new UnauthorizedParticipantException(
                    "User " + requesterId + " cannot edit message " + messageId);
        }
        message.setContent(newContent);
        return messageRepository.save(message);
    }

    /**
     * Delete a message permanently.
     * Only the original sender may delete.
     */
    @Transactional
    public void deleteMessage(Long messageId, Long requesterId) {
        Message message = messageRepository.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("Message " + messageId + " not found"));
        if (!message.getSenderId().equals(requesterId)) {
            throw new UnauthorizedParticipantException(
                    "User " + requesterId + " cannot delete message " + messageId);
        }
        messageRepository.delete(message);
    }

    /**
     * Mark as read all messages in the conversation that were sent by
     * the other participant (i.e., not by userId).
     * Returns the number of rows updated.
     */
    @Transactional
    public int markMessagesAsRead(Long conversationId, Long userId) {
        Conversation conversation = findConversation(conversationId);
        validateParticipant(conversation, userId, "mark messages as read");
        return messageRepository.markAsRead(conversationId, userId);
    }

    /** Number of unread messages in a conversation. */
    public long countUnreadMessages(Long conversationId) {
        findConversation(conversationId);
        return messageRepository.countByConversation_IdAndIsReadFalse(conversationId);
    }

    /** Total number of messages in a conversation, read or not. */
    public long countMessages(Long conversationId) {
        return messageRepository.countByConversation_Id(conversationId);
    }

    // ---- private helpers ----

    private Conversation findConversation(Long conversationId) {
        return conversationRepository.findById(conversationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Conversation not found with id: " + conversationId));
    }

    private void validateParticipant(Conversation conversation, Long userId, String action) {
        boolean isParticipant = userId.equals(conversation.getDriverId())
                || userId.equals(conversation.getPassengerId());
        if (!isParticipant) {
            throw new UnauthorizedParticipantException(
                    "User " + userId + " is not allowed to " + action
                    + " in conversation " + conversation.getId());
        }
    }

    /**
     * Post a system message (senderId = 0) in a conversation.
     * Used by RideEventConsumer for automated notifications.
     */
    @Transactional
    public Message sendSystemMessage(Long conversationId, String content) {
        Conversation conversation = findConversation(conversationId);
        Message message = new Message();
        message.setSenderId(0L);   // 0 = system sender
        message.setContent(content);
        message.setConversation(conversation);
        return messageRepository.save(message);
    }
}
