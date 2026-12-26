package com.skillsphere.dto;

import com.skillsphere.model.SkillLevel;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record SkillRequest(
    @NotBlank(message = "Skill name is required") @Size(max = 80) String name,
    @NotNull(message = "Skill level is required") SkillLevel level
) {}
