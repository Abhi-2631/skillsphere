package com.skillsphere.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SendMessageRequest(
    @NotBlank(message = "Message body cannot be empty")
    @Size(max = 2000, message = "Message cannot exceed 2000 characters")
    String body
) {}
