package com.sms.dto;

import com.sms.entity.CourseStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CourseRequest(
        @NotBlank(message = "Course name is required")
        @Size(min = 3, max = 120, message = "Course name must be between 3 and 120 characters")
        String name,

        @NotBlank(message = "Course code is required")
        @Pattern(regexp = "^[A-Za-z0-9-]{2,20}$", message = "Course code must be 2-20 letters, numbers or hyphens")
        String code,

        @NotBlank(message = "Description is required")
        @Size(min = 10, max = 500, message = "Description must be between 10 and 500 characters")
        String description,

        @NotNull(message = "Duration is required")
        @Min(value = 1, message = "Duration must be at least 1 month")
        @Max(value = 72, message = "Duration must be 72 months or fewer")
        Integer durationMonths,

        @NotNull(message = "Status is required")
        CourseStatus status
) {
}
