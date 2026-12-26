package com.skillsphere.repository;

import com.skillsphere.model.TeamApplication;
import com.skillsphere.model.TeamApplicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TeamApplicationRepository extends JpaRepository<TeamApplication, Long> {
    Optional<TeamApplication> findByTeamIdAndStudentId(Long teamId, Long studentId);
    Optional<TeamApplication> findByIdAndTeamId(Long id, Long teamId);
    boolean existsByTeamIdAndStudentIdAndStatus(Long teamId, Long studentId, TeamApplicationStatus status);
    long countByTeamIdAndStatus(Long teamId, TeamApplicationStatus status);
    List<TeamApplication> findByStudentId(Long studentId);
    List<TeamApplication> findByStudentIdAndStatus(Long studentId, TeamApplicationStatus status);
    List<TeamApplication> findByTeamIdAndStatus(Long teamId, TeamApplicationStatus status);
}
