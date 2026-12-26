package com.skillsphere.repository;

import com.skillsphere.model.CommunityMember;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CommunityMemberRepository extends JpaRepository<CommunityMember, Long> {
    Optional<CommunityMember> findByCommunityIdAndStudentId(Long communityId, Long studentId);
    boolean existsByCommunityIdAndStudentId(Long communityId, Long studentId);
    long countByCommunityId(Long communityId);
    List<CommunityMember> findByStudentId(Long studentId);
}
