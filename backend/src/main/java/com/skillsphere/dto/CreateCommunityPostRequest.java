package com.skillsphere.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateCommunityPostRequest(
    @NotBlank(message = "Post content cannot be empty") @Size(max = 2000) String content
) {}
