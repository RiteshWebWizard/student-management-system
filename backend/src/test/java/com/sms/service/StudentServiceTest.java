package com.sms.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.sms.dto.StudentRequest;
import com.sms.dto.StudentResponse;
import com.sms.entity.ActivityType;
import com.sms.entity.Course;
import com.sms.entity.Gender;
import com.sms.entity.Student;
import com.sms.entity.StudentStatus;
import com.sms.exception.ConflictException;
import com.sms.exception.ResourceNotFoundException;
import com.sms.repository.CourseRepository;
import com.sms.repository.StudentRepository;
import java.time.LocalDate;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class StudentServiceTest {

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private CourseRepository courseRepository;

    @Mock
    private ActivityService activityService;

    @InjectMocks
    private StudentService studentService;

    private Course course;

    @BeforeEach
    void setUp() {
        course = new Course();
        course.setName("Computer Science");
        course.setCode("CS-101");
        course.setDescription("A demo course description for tests.");
        course.setDurationMonths(36);
        course.setStatus(com.sms.entity.CourseStatus.ACTIVE);
    }

    private StudentRequest validRequest() {
        return new StudentRequest(
                "stu-2026-501",
                "  Ada   Lovelace ",
                " Ada.Lovelace@Example.com ",
                "+1 555 0199",
                22,
                Gender.FEMALE,
                1L,
                LocalDate.now().minusMonths(1),
                StudentStatus.ACTIVE);
    }

    @Test
    void createNormalizesFieldsAndLogsActivity() {
        when(studentRepository.existsByStudentIdIgnoreCase(anyString())).thenReturn(false);
        when(studentRepository.existsByEmailIgnoreCase(anyString())).thenReturn(false);
        when(courseRepository.findById(1L)).thenReturn(Optional.of(course));
        when(studentRepository.save(any(Student.class))).thenAnswer(invocation -> invocation.getArgument(0));

        StudentResponse response = studentService.create(validRequest());

        assertThat(response.studentId()).isEqualTo("STU-2026-501");
        assertThat(response.email()).isEqualTo("ada.lovelace@example.com");
        assertThat(response.fullName()).isEqualTo("Ada Lovelace");
        assertThat(response.course().code()).isEqualTo("CS-101");
        verify(activityService).log(any(ActivityType.class), anyString());
    }

    @Test
    void createRejectsDuplicateStudentId() {
        when(studentRepository.existsByStudentIdIgnoreCase("STU-2026-501")).thenReturn(true);

        assertThatThrownBy(() -> studentService.create(validRequest()))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("already registered");

        verify(studentRepository, never()).save(any(Student.class));
    }

    @Test
    void createRejectsDuplicateEmail() {
        when(studentRepository.existsByStudentIdIgnoreCase(anyString())).thenReturn(false);
        when(studentRepository.existsByEmailIgnoreCase("ada.lovelace@example.com")).thenReturn(true);

        assertThatThrownBy(() -> studentService.create(validRequest()))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("Email");
    }

    @Test
    void createRejectsUnknownCourse() {
        when(courseRepository.findById(99L)).thenReturn(Optional.empty());

        StudentRequest request = new StudentRequest("STU-2026-509", "Grace Hopper", "grace@example.com",
                "+1 555 0100", 30, Gender.FEMALE, 99L, LocalDate.now(), StudentStatus.ACTIVE);

        assertThatThrownBy(() -> studentService.create(request))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Course not found");
    }

    @Test
    void deleteRejectsMissingStudent() {
        when(studentRepository.findById(404L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> studentService.delete(404L))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
