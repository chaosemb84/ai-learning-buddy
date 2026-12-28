
package com.ailearningbuddy.api.dto;

public record CourseResponse(
    String id,
    String title,
    String description,
    String level,
    int durationWeeks,
    String status,
    String learningTrackId,
    String learningTrackTitle,
    int moduleCount
) {}
