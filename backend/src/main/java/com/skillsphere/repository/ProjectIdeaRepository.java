package com.skillsphere.repository;

import com.skillsphere.model.ProjectIdea;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProjectIdeaRepository extends JpaRepository<ProjectIdea, Long> {
    List<ProjectIdea> findAllByOrderByCreatedAtDesc();
}
