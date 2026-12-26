package com.skillsphere.repository;

import com.skillsphere.model.ProjectStar;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ProjectStarRepository extends JpaRepository<ProjectStar, Long> {
    Optional<ProjectStar> findByProjectIdAndStudentId(Long projectId, Long studentId);
    boolean existsByProjectIdAndStudentId(Long projectId, Long studentId);
    long countByProjectId(Long projectId);
    List<ProjectStar> findByStudentId(Long studentId);
}
