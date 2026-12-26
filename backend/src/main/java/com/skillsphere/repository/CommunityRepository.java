package com.skillsphere.repository;

import com.skillsphere.model.Community;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CommunityRepository extends JpaRepository<Community, Long> {
    List<Community> findAllByOrderByCreatedAtDesc();
    boolean existsByNameIgnoreCase(String name);
}
