
package com.ailearningbuddy.api.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ModuleCreateRequest(

    @NotBlank(message = "Module title is required")
    @Size(max = 200)
    String title,

    @Size(max = 2000)
    String description,

    @Min(value = 1, message = "Sequence number must be at least 1")
    int sequenceNumber

) {}
