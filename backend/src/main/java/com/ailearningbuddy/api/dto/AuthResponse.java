
package com.ailearningbuddy.api.dto;

public record AuthResponse(
    String id,
    String fullName,
    String email,
    String role,
    String message
) {}
