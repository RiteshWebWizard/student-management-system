package com.sms.service;

import com.sms.dto.CourseRequest;
import com.sms.dto.CourseResponse;
import com.sms.entity.ActivityType;
import com.sms.entity.Course;
import com.sms.exception.ConflictException;
import com.sms.exception.ResourceNotFoundException;
import com.sms.repository.CourseRepository;
import com.sms.repository.StudentRepository;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CourseService {

    private final CourseRepository courseRepository;
    private final StudentRepository studentRepository;
    private final ActivityService activityService;

    public CourseService(CourseRepository courseRepository,
                         StudentRepository studentRepository,
                         ActivityService activityService) {
        this.courseRepository = courseRepository;
        this.studentRepository = studentRepository;
        this.activityService = activityService;
    }

    @Transactional(readOnly = true)
    public List<CourseResponse> findAll() {
        Map<Long, Long> counts = studentCounts();
        return courseRepository.findAllByOrderByNameAsc().stream()
                .map(course -> CourseResponse.from(course, counts.getOrDefault(course.getId(), 0L)))
                .toList();
    }

    @Transactional(readOnly = true)
    public CourseResponse findById(Long id) {
        Course course = requireCourse(id);
        return CourseResponse.from(course, studentRepository.countByCourse(id));
    }

    @Transactional
    public CourseResponse create(CourseRequest request) {
        String code = normalizeCode(request.code());
        String name = request.name().trim();

        if (courseRepository.existsByCodeIgnoreCase(code)) {
            throw new ConflictException("Course code '" + code + "' is already in use.");
        }
        if (courseRepository.existsByNameIgnoreCase(name)) {
            throw new ConflictException("A course named '" + name + "' already exists.");
        }

        Course course = new Course();
        applyRequest(course, request, name, code);
        courseRepository.save(course);

        activityService.log(ActivityType.COURSE_CREATED, "Created course " + course.getName() + " (" + code + ")");
        return CourseResponse.from(course, 0);
    }

    @Transactional
    public CourseResponse update(Long id, CourseRequest request) {
        Course course = requireCourse(id);
        String code = normalizeCode(request.code());
        String name = request.name().trim();

        if (courseRepository.existsByCodeIgnoreCaseAndIdNot(code, id)) {
            throw new ConflictException("Course code '" + code + "' is already in use.");
        }
        if (courseRepository.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw new ConflictException("A course named '" + name + "' already exists.");
        }

        applyRequest(course, request, name, code);
        courseRepository.save(course);

        activityService.log(ActivityType.COURSE_UPDATED, "Updated course " + course.getName() + " (" + code + ")");
        return CourseResponse.from(course, studentRepository.countByCourse(id));
    }

    @Transactional
    public void delete(Long id) {
        Course course = requireCourse(id);
        long enrolled = studentRepository.countByCourse(id);
        if (enrolled > 0) {
            throw new ConflictException("This course has " + enrolled
                    + " enrolled student(s). Move or delete them before deleting the course.");
        }
        String description = course.getName() + " (" + course.getCode() + ")";
        courseRepository.delete(course);
        activityService.log(ActivityType.COURSE_DELETED, "Deleted course " + description);
    }

    private Course requireCourse(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id " + id));
    }

    private Map<Long, Long> studentCounts() {
        Map<Long, Long> counts = new HashMap<>();
        for (Object[] row : studentRepository.countStudentsByCourse()) {
            counts.put((Long) row[0], ((Number) row[1]).longValue());
        }
        return counts;
    }

    private void applyRequest(Course course, CourseRequest request, String name, String code) {
        course.setName(name);
        course.setCode(code);
        course.setDescription(request.description().trim());
        course.setDurationMonths(request.durationMonths());
        course.setStatus(request.status());
    }

    private String normalizeCode(String value) {
        return value == null ? "" : value.trim().toUpperCase(Locale.ROOT);
    }
}
