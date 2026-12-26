package com.skillsphere.repository;

import com.skillsphere.model.ProjectCollaborator;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ProjectCollaboratorRepository extends JpaRepository<ProjectCollaborator, Long> {
    Optional<ProjectCollaborator> findByProjectIdAndStudentId(Long projectId, Long studentId);
    boolean existsByProjectIdAndStudentId(Long projectId, Long studentId);
    long countByProjectId(Long projectId);
    List<ProjectCollaborator> findByStudentId(Long studentId);
}
