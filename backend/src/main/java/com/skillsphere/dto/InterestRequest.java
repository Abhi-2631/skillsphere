package com.skillsphere.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record InterestRequest(
    @NotBlank(message = "Interest cannot be blank") @Size(max = 80) String interest
) {}
