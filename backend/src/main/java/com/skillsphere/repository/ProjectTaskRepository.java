package com.skillsphere.repository;

import com.skillsphere.model.ProjectTask;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ProjectTaskRepository extends JpaRepository<ProjectTask, Long> {
    List<ProjectTask> findByProjectIdOrderByCreatedAtAsc(Long projectId);
    Optional<ProjectTask> findByIdAndProjectId(Long id, Long projectId);
}
