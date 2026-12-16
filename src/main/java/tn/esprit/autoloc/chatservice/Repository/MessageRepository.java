package tn.esprit.autoloc.chatservice.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import tn.esprit.autoloc.chatservice.Entities.Message;

import java.util.List;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {

    /** All messages in a conversation, oldest first. */
    List<Message> findByConversation_IdOrderBySentAtAsc(Long conversationId);

    /** All messages sent by a specific user across all conversations. */
    List<Message> findBySenderId(Long senderId);

    /** Unread messages in a conversation (sent by the other participant). */
    List<Message> findByConversation_IdAndIsReadFalse(Long conversationId);

    /** Count of unread messages in a conversation. */
    long countByConversation_IdAndIsReadFalse(Long conversationId);

    /** Total number of messages in a conversation (avoids touching the lazy collection). */
    long countByConversation_Id(Long conversationId);

    /**
     * Bulk-mark as read all messages in a conversation
     * that were NOT sent by the reading user.
     */
    @Modifying
    @Query("UPDATE Message m SET m.isRead = true " +
           "WHERE m.conversation.id = :conversationId " +
           "AND m.senderId <> :userId " +
           "AND m.isRead = false")
    int markAsRead(@Param("conversationId") Long conversationId,
                   @Param("userId") Long userId);
}
