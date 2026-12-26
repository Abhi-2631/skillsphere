package com.skillsphere.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ProjectRequest(
    @NotBlank(message = "Project title is required") @Size(max = 140) String title,
    @Size(max = 200) String stack,
    @Size(max = 2000) String description
) {}
