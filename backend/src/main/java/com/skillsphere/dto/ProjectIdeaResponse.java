package com.skillsphere.dto;

import com.skillsphere.model.ProjectIdea;
import com.skillsphere.model.ProjectTaskStatus;
import java.util.List;

public record ProjectIdeaResponse(
    Long id,
    String title,
    String author,
    boolean isOwner,
    String stage,
    long stars,
    boolean starred,
    boolean joined,
    long collaborators,
    List<String> stack,
    String description,
    List<TaskDto> tasks
) {
    public record TaskDto(Long id, String title, ProjectTaskStatus status, String assigneeName) {}

    public static ProjectIdeaResponse from(
            ProjectIdea p,
            boolean isOwner,
            long stars,
            boolean starred,
            long collaborators,
            boolean joined,
            List<TaskDto> tasks
    ) {
        return new ProjectIdeaResponse(
            p.getId(),
            p.getTitle(),
            p.getAuthor().getFullName(),
            isOwner,
            p.getStage(),
            stars,
            starred,
            joined,
            collaborators,
            List.copyOf(p.getStack()),
            p.getDescription(),
            tasks
        );
    }
}
