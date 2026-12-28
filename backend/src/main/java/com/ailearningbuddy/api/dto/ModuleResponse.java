
package com.ailearningbuddy.api.dto;

public record ModuleResponse(
    String id,
    String title,
    String description,
    int sequenceNumber,
    int lessonCount
) {}
