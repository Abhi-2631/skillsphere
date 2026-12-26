package com.skillsphere.repository;

import com.skillsphere.model.StudentProject;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface StudentProjectRepository extends JpaRepository<StudentProject, Long> {
    Optional<StudentProject> findByIdAndStudentId(Long id, Long studentId);
}
