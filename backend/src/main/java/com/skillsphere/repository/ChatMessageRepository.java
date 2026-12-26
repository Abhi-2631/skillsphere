package com.skillsphere.repository;

import com.skillsphere.model.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    @Query("""
        SELECT m FROM ChatMessage m
        WHERE m.team IS NULL AND (m.sender.id = :me OR m.recipient.id = :me)
        ORDER BY m.sentAt ASC
    """)
    List<ChatMessage> findDirectMessagesFor(@Param("me") Long studentId);

    List<ChatMessage> findByTeamIdOrderBySentAtAsc(Long teamId);
}
