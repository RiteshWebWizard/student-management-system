package com.sms.dto;

import com.sms.entity.Course;
import com.sms.entity.CourseStatus;
import java.time.LocalDateTime;

public record CourseResponse(
        Long id,
        String name,
        String code,
        String description,
        Integer durationMonths,
        CourseStatus status,
        long studentCount,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public static CourseResponse from(Course course, long studentCount) {
        return new CourseResponse(
                course.getId(),
                course.getName(),
                course.getCode(),
                course.getDescription(),
                course.getDurationMonths(),
                course.getStatus(),
                studentCount,
                course.getCreatedAt(),
                course.getUpdatedAt());
    }
}
