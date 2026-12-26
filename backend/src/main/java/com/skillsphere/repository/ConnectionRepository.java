package com.skillsphere.repository;

import com.skillsphere.model.Connection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface ConnectionRepository extends JpaRepository<Connection, Long> {

    List<Connection> findByRequesterIdOrRecipientId(Long requesterId, Long recipientId);

    @Query("""
        SELECT c FROM Connection c
        WHERE (c.requester.id = :a AND c.recipient.id = :b)
           OR (c.requester.id = :b AND c.recipient.id = :a)
    """)
    Optional<Connection> findBetween(@Param("a") Long a, @Param("b") Long b);

    Optional<Connection> findByIdAndRecipientId(Long id, Long recipientId);
}
