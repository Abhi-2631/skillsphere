package com.skillsphere.dto;

import com.skillsphere.model.SkillLevel;
import jakarta.validation.constraints.NotNull;

public record UpdateSkillLevelRequest(
    @NotNull(message = "Skill level is required") SkillLevel level
) {}
