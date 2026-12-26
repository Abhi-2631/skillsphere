package com.skillsphere.dto;

import jakarta.validation.constraints.*;
import java.util.List;

public record CreateTeamRequest(
    @NotBlank(message = "Team name is required")
    @Size(max = 100, message = "Team name is too long")
    String name,

    @NotBlank(message = "Hackathon or project name is required")
    @Size(max = 120, message = "Event name is too long")
    String event,

    @NotNull(message = "Max members is required")
    @Min(value = 2, message = "Team must allow at least 2 members")
    @Max(value = 20, message = "Team cannot exceed 20 members")
    Integer maxMembers,

    @NotEmpty(message = "At least one needed role is required")
    List<@NotBlank String> neededRoles,

    @NotEmpty(message = "At least one required skill is required")
    List<@NotBlank String> skillsRequired,

    @NotBlank(message = "Description is required")
    @Size(max = 1000, message = "Description is too long")
    String description
) {}
