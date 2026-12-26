package com.skillsphere.repository;

import com.skillsphere.model.StudentSkill;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface StudentSkillRepository extends JpaRepository<StudentSkill, Long> {
    boolean existsByStudentIdAndSkillNameIgnoreCase(Long studentId, String skillName);
    Optional<StudentSkill> findByIdAndStudentId(Long id, Long studentId);
}
