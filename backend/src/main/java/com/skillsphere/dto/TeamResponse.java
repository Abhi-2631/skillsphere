package com.skillsphere.dto;

import com.skillsphere.model.Team;
import java.util.List;

public record TeamResponse(
    Long id,
    String name,
    String event,
    String lead,
    String college,
    long membersCount,
    int maxMembers,
    List<String> neededRoles,
    List<String> skillsRequired,
    String description,
    String membershipStatus,
    boolean isOwner,
    List<ApplicantDto> pendingApplicants,
    List<ApplicantDto> acceptedMembers
) {
    public record ApplicantDto(Long id, Long studentId, String studentName, String college) {}

    public static TeamResponse from(
            Team t,
            long acceptedCount,
            String membershipStatus,
            boolean isOwner,
            List<ApplicantDto> pendingApplicants,
            List<ApplicantDto> acceptedMembers
    ) {
        return new TeamResponse(
            t.getId(),
            t.getName(),
            t.getEventName(),
            t.getLead().getFullName(),
            t.getLead().getCollege(),
            1 + acceptedCount,
            t.getMaxMembers(),
            List.copyOf(t.getNeededRoles()),
            List.copyOf(t.getSkillsRequired()),
            t.getDescription(),
            membershipStatus,
            isOwner,
            isOwner ? pendingApplicants : List.of(),
            isOwner ? acceptedMembers : List.of()
        );
    }
}
