package com.skillsphere.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

public record CreateProjectIdeaRequest(
    @NotBlank(message = "Project title is required") @Size(max = 160) String title,
    @NotBlank
    @Pattern(regexp = "^(Idea / Recruiting|Prototype|In Progress)$", message = "Invalid project stage")
    String stage,
    @Size(max = 15) List<@NotBlank @Size(max = 60) String> stack,
    @Size(max = 2000) String description
) {}
