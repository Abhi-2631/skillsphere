package com.skillsphere.dto;

public record AuthResponse(
    String token,
    String tokenType,
    ProfileResponse student
) {}
