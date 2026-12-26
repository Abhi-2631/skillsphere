package com.skillsphere.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record LanguageRequest(
    @NotBlank(message = "Language name is required") @Size(max = 60) String name,
    @NotBlank(message = "Proficiency level is required")
    @Pattern(regexp = "^(Basic|Conversational|Fluent|Native)$", message = "Level must be Basic, Conversational, Fluent, or Native")
    String level
) {}
