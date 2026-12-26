package com.skillsphere.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
    @NotBlank(message = "Full name cannot be blank") @Size(max = 120) String fullName,
    @NotBlank(message = "College cannot be blank") @Size(max = 160) String college,
    @NotBlank(message = "Branch cannot be blank") @Size(max = 120) String branch,
    @Size(max = 40) String academicYear,
    @Size(max = 1000) String bio
) {}
