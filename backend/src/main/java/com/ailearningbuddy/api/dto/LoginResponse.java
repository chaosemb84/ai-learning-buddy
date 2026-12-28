
package com.ailearningbuddy.api.dto;

public record LoginResponse(
        String id,
        String fullName,
        String email,
        String role,
        String accessToken,
        String tokenType,
        String message
) {}
