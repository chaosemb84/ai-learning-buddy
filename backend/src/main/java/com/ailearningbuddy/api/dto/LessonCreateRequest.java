
package com.ailearningbuddy.api.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LessonCreateRequest(

    @NotBlank(message = "Lesson title is required")
    @Size(max = 200)
    String title,

    @Size(max = 2000)
    String description,

    String content,

    @NotBlank(message = "Content type is required")
    String contentType,

    @Min(value = 0, message = "Duration cannot be negative")
    int durationMinutes,

    @Min(value = 1, message = "Sequence number must be at least 1")
    int sequenceNumber,

    boolean preview

) {}
