package com.skillsphere.repository;

import com.skillsphere.model.StudentLanguage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface StudentLanguageRepository extends JpaRepository<StudentLanguage, Long> {
    boolean existsByStudentIdAndLanguageNameIgnoreCase(Long studentId, String languageName);
    Optional<StudentLanguage> findByIdAndStudentId(Long id, Long studentId);
}
