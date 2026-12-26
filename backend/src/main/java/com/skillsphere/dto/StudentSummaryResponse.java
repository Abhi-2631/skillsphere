package com.skillsphere.dto;

import com.skillsphere.model.Student;
import java.util.List;

public record StudentSummaryResponse(
    Long id,
    String fullName,
    String college,
    String branch,
    String academicYear,
    String bio,
    List<ProfileResponse.SkillDto> skills,
    List<ProfileResponse.LanguageDto> languages,
    List<String> interests,
    List<String> projects,
    String connectionStatus,
    Long connectionId
) {
    public static StudentSummaryResponse from(Student s, String connectionStatus, Long connectionId) {
        return new StudentSummaryResponse(
            s.getId(),
            s.getFullName(),
            s.getCollege(),
            s.getBranch(),
            s.getAcademicYear(),
            s.getBio(),
            s.getSkills().stream()
                .map(sk -> new ProfileResponse.SkillDto(sk.getId(), sk.getSkillName(), sk.getProficiency()))
                .toList(),
            s.getLanguages().stream()
                .map(l -> new ProfileResponse.LanguageDto(l.getId(), l.getLanguageName(), l.getProficiency()))
                .toList(),
            List.copyOf(s.getInterests()),
            s.getProjects().stream().map(p -> p.getTitle()).toList(),
            connectionStatus,
            connectionId
        );
    }
}
