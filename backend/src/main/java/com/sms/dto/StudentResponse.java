package com.sms.dto;

import com.sms.entity.Course;
import com.sms.entity.Gender;
import com.sms.entity.Student;
import com.sms.entity.StudentStatus;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record StudentResponse(
        Long id,
        String studentId,
        String fullName,
        String email,
        String phone,
        Integer age,
        Gender gender,
        LocalDate enrollmentDate,
        StudentStatus status,
        CourseSummary course,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public static StudentResponse from(Student student) {
        Course course = student.getCourse();
        CourseSummary summary = course == null
                ? null
                : new CourseSummary(course.getId(), course.getName(), course.getCode());
        return new StudentResponse(
                student.getId(),
                student.getStudentId(),
                student.getFullName(),
                student.getEmail(),
                student.getPhone(),
                student.getAge(),
                student.getGender(),
                student.getEnrollmentDate(),
                student.getStatus(),
                summary,
                student.getCreatedAt(),
                student.getUpdatedAt());
    }

    public record CourseSummary(Long id, String name, String code) {
    }
}
