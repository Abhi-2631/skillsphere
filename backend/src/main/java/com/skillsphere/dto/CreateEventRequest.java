package com.skillsphere.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

public record CreateEventRequest(
    @NotBlank(message = "Event title is required") @Size(max = 180) String title,
    @NotBlank(message = "Category is required")
    @Pattern(regexp = "^(Hackathon|CodeFest|Competition|Workshop)$", message = "Category must be Hackathon, CodeFest, Competition, or Workshop")
    String category,
    @Size(max = 160) String organizer,
    @NotBlank(message = "Event date is required") @Size(max = 80) String date,
    @Size(max = 60) String mode,
    @Size(max = 120) String prize,
    @Size(max = 10) List<@NotBlank @Size(max = 60) String> tags,
    @Size(max = 2000) String description
) {}
