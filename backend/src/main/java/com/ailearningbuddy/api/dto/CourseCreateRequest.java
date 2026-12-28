
package com.ailearningbuddy.api.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CourseCreateRequest(

    @NotBlank(message = "Course title is required")
    @Size(max = 200)
    String title,

    @Size(max = 2000)
    String description,

    @Size(max = 30)
    String level,

    @Min(value = 0, message = "Duration cannot be negative")
    int durationWeeks,

    @NotBlank(message = "Learning track ID is required")
    String learningTrackId

) {}
