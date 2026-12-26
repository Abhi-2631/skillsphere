package com.skillsphere.dto;

import com.skillsphere.model.ProjectTaskStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateProjectTaskStatusRequest(
    @NotNull(message = "Task status is required") ProjectTaskStatus status
) {}
