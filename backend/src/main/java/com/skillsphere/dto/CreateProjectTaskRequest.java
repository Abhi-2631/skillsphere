package com.skillsphere.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateProjectTaskRequest(
    @NotBlank(message = "Task title is required") @Size(max = 160) String title,
    @Size(max = 120) String assigneeName
) {}
