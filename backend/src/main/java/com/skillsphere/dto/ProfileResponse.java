package com.skillsphere.dto;

import com.skillsphere.model.SkillLevel;
import com.skillsphere.model.Student;
import java.util.List;

public record ProfileResponse(
    Long id,
    String fullName,
    String email,
    String college,
    String branch,
    String academicYear,
    String bio,
    List<SkillDto> skills,
    List<LanguageDto> languages,
    List<String> interests,
    List<ProjectDto> projects
) {
    public record SkillDto(Long id, String name, SkillLevel level) {}
    public record LanguageDto(Long id, String name, String level) {}
    public record ProjectDto(Long id, String title, String stack, String description) {}

    public static ProfileResponse from(Student s) {
        return new ProfileResponse(
            s.getId(),
            s.getFullName(),
            s.getEmail(),
            s.getCollege(),
            s.getBranch(),
            s.getAcademicYear(),
            s.getBio(),
            s.getSkills().stream().map(sk -> new SkillDto(sk.getId(), sk.getSkillName(), sk.getProficiency())).toList(),
            s.getLanguages().stream().map(l -> new LanguageDto(l.getId(), l.getLanguageName(), l.getProficiency())).toList(),
            List.copyOf(s.getInterests()),
            s.getProjects().stream().map(p -> new ProjectDto(p.getId(), p.getTitle(), p.getTechStack(), p.getDescription())).toList()
        );
    }

        public static ProfileResponse publicFrom(Student s) {
        ProfileResponse full = from(s);
        return new ProfileResponse(
            full.id(),
            full.fullName(),
            null,
            full.college(),
            full.branch(),
            full.academicYear(),
            full.bio(),
            full.skills(),
            full.languages(),
            full.interests(),
            full.projects()
        );
    }

}
