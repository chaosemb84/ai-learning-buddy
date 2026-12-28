
package com.ailearningbuddy.api.dto;

public record LessonResponse(
    String id,
    String title,
    String description,
    String content,
    String contentType,
    int durationMinutes,
    int sequenceNumber,
    boolean preview
) {}
