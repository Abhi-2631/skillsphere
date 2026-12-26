package com.skillsphere.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateCommunityRequest(
    @NotBlank(message = "Community name is required") @Size(max = 120) String name,
    @NotBlank(message = "Category is required") @Size(max = 60) String category,
    @Size(max = 2000) String description
) {}
