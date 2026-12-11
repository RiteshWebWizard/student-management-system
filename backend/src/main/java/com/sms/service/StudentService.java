package com.sms.service;

import com.sms.dto.PageResponse;
import com.sms.dto.StudentRequest;
import com.sms.dto.StudentResponse;
import com.sms.entity.ActivityType;
import com.sms.entity.Course;
import com.sms.entity.Student;
import com.sms.entity.StudentStatus;
import com.sms.exception.ConflictException;
import com.sms.exception.ResourceNotFoundException;
import com.sms.repository.CourseRepository;
import com.sms.repository.StudentRepository;
import com.sms.repository.StudentSpecifications;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
public class StudentService {

    private static final Map<String, String> SORTABLE_FIELDS = Map.of(
            "name", "fullName",
            "fullName", "fullName",
            "studentId", "studentId",
            "email", "email",
            "status", "status",
            "enrollmentDate", "enrollmentDate",
            "createdAt", "createdAt");

    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final ActivityService activityService;

    public StudentService(StudentRepository studentRepository,
                          CourseRepository courseRepository,
                          ActivityService activityService) {
        this.studentRepository = studentRepository;
        this.courseRepository = courseRepository;
        this.activityService = activityService;
    }

    @Transactional(readOnly = true)
    public PageResponse<StudentResponse> findAll(String search,
                                                 Long courseId,
                                                 StudentStatus status,
                                                 int page,
                                                 int size,
                                                 String sortBy,
                                                 String direction) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        String property = SORTABLE_FIELDS.getOrDefault(sortBy, "createdAt");
        Sort.Direction sortDirection = "asc".equalsIgnoreCase(direction) ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(sortDirection, property));

        Page<Student> students = studentRepository.findAll(
                StudentSpecifications.withFilters(search, courseId, status),
                pageable);
        return PageResponse.from(students.map(StudentResponse::from));
    }

    @Transactional(readOnly = true)
    public StudentResponse findById(Long id) {
        return StudentResponse.from(requireStudent(id));
    }

    @Transactional(readOnly = true)
    public List<StudentResponse> findRecent() {
        return studentRepository.findTop5ByOrderByCreatedAtDesc().stream()
                .map(StudentResponse::from)
                .toList();
    }

    @Transactional
    public StudentResponse create(StudentRequest request) {
        String studentId = normalizeStudentId(request.studentId());
        String email = normalizeEmail(request.email());

        if (studentRepository.existsByStudentIdIgnoreCase(studentId)) {
            throw new ConflictException("Student ID '" + studentId + "' is already registered.");
        }
        if (studentRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Email '" + email + "' is already registered.");
        }

        Course course = requireCourse(request.courseId());
        Student student = new Student();
        applyRequest(student, request, studentId, email, course);
        studentRepository.save(student);

        activityService.log(ActivityType.STUDENT_CREATED,
                "Registered student " + student.getFullName() + " (" + studentId + ")");
        return StudentResponse.from(student);
    }

    @Transactional
    public StudentResponse update(Long id, StudentRequest request) {
        Student student = requireStudent(id);
        String studentId = normalizeStudentId(request.studentId());
        String email = normalizeEmail(request.email());

        if (studentRepository.existsByStudentIdIgnoreCaseAndIdNot(studentId, id)) {
            throw new ConflictException("Student ID '" + studentId + "' is already registered.");
        }
        if (studentRepository.existsByEmailIgnoreCaseAndIdNot(email, id)) {
            throw new ConflictException("Email '" + email + "' is already registered.");
        }

        Course course = requireCourse(request.courseId());
        applyRequest(student, request, studentId, email, course);
        studentRepository.save(student);

        activityService.log(ActivityType.STUDENT_UPDATED,
                "Updated student record for " + student.getFullName() + " (" + studentId + ")");
        return StudentResponse.from(student);
    }

    @Transactional
    public void delete(Long id) {
        Student student = requireStudent(id);
        String description = student.getFullName() + " (" + student.getStudentId() + ")";
        studentRepository.delete(student);
        activityService.log(ActivityType.STUDENT_DELETED, "Deleted student " + description);
    }

    private Student requireStudent(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id " + id));
    }

    private Course requireCourse(Long courseId) {
        return courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id " + courseId));
    }

    private void applyRequest(Student student, StudentRequest request, String studentId, String email, Course course) {
        student.setStudentId(studentId);
        student.setFullName(request.fullName().trim().replaceAll("\\s+", " "));
        student.setEmail(email);
        student.setPhone(request.phone().trim());
        student.setAge(request.age());
        student.setGender(request.gender());
        student.setEnrollmentDate(request.enrollmentDate());
        student.setStatus(request.status());
        student.setCourse(course);
    }

    private String normalizeStudentId(String value) {
        return value == null ? "" : value.trim().toUpperCase(Locale.ROOT);
    }

    private String normalizeEmail(String value) {
        return value == null ? "" : value.trim().toLowerCase(Locale.ROOT);
    }
}
