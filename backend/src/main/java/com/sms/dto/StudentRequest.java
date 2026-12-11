package com.sms.dto;

import com.sms.entity.Gender;
import com.sms.entity.StudentStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record StudentRequest(
        @NotBlank(message = "Student ID is required")
        @Pattern(regexp = "^[A-Za-z0-9-]{4,20}$", message = "Student ID must be 4-20 letters, numbers or hyphens")
        String studentId,

        @NotBlank(message = "Full name is required")
        @Size(min = 3, max = 100, message = "Full name must be between 3 and 100 characters")
        String fullName,

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email address")
        @Size(max = 120, message = "Email must be 120 characters or fewer")
        String email,

        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^[0-9+()\\-\\s]{7,20}$", message = "Enter a valid phone number")
        String phone,

        @NotNull(message = "Age is required")
        @Min(value = 15, message = "Age must be at least 15")
        @Max(value = 100, message = "Age must be 100 or less")
        Integer age,

        @NotNull(message = "Gender is required")
        Gender gender,

        @NotNull(message = "Course is required")
        Long courseId,

        @NotNull(message = "Enrollment date is required")
        @PastOrPresent(message = "Enrollment date cannot be in the future")
        LocalDate enrollmentDate,

        @NotNull(message = "Status is required")
        StudentStatus status
) {
}
