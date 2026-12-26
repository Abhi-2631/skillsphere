package com.skillsphere.repository;

import com.skillsphere.model.Team;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TeamRepository extends JpaRepository<Team, Long> {
    List<Team> findAllByOrderByCreatedAtDesc();
    List<Team> findByLeadId(Long leadId);
}
