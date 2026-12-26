package com.skillsphere.repository;

import com.skillsphere.model.CommunityPost;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CommunityPostRepository extends JpaRepository<CommunityPost, Long> {
    List<CommunityPost> findByCommunityIdOrderByCreatedAtDesc(Long communityId);
    Optional<CommunityPost> findByIdAndCommunityId(Long id, Long communityId);
}
