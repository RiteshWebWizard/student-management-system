package com.sms.service;

import com.sms.dto.CourseDistribution;
import com.sms.dto.DashboardStatsResponse;
import com.sms.dto.EnrollmentPoint;
import com.sms.dto.StudentResponse;
import com.sms.entity.Course;
import com.sms.entity.CourseStatus;
import com.sms.entity.Student;
import com.sms.entity.StudentStatus;
import com.sms.repository.CourseRepository;
import com.sms.repository.StudentRepository;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {

    private static final int ENROLLMENT_MONTHS = 6;

    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final StudentService studentService;
    private final ActivityService activityService;

    public DashboardService(StudentRepository studentRepository,
                            CourseRepository courseRepository,
                            StudentService studentService,
                            ActivityService activityService) {
        this.studentRepository = studentRepository;
        this.courseRepository = courseRepository;
        this.studentService = studentService;
        this.activityService = activityService;
    }

    @Transactional(readOnly = true)
    public DashboardStatsResponse getStats() {
        YearMonth thisMonth = YearMonth.now();
        long newThisMonth = studentRepository.countByEnrollmentDateGreaterThanEqual(thisMonth.atDay(1));
        List<StudentResponse> recentStudents = studentService.findRecent();

        return new DashboardStatsResponse(
                studentRepository.count(),
                studentRepository.countByStatus(StudentStatus.ACTIVE),
                courseRepository.count(),
                courseRepository.countByStatus(CourseStatus.ACTIVE),
                studentRepository.countByStatus(StudentStatus.GRADUATED),
                newThisMonth,
                recentStudents,
                activityService.recent(6));
    }

    @Transactional(readOnly = true)
    public List<EnrollmentPoint> getEnrollmentTrend() {
        YearMonth start = YearMonth.now().minusMonths(ENROLLMENT_MONTHS - 1L);
        List<Student> students = studentRepository.findByEnrollmentDateGreaterThanEqual(start.atDay(1));

        Map<YearMonth, Long> counts = new HashMap<>();
        for (Student student : students) {
            YearMonth month = YearMonth.from(student.getEnrollmentDate());
            counts.merge(month, 1L, Long::sum);
        }

        return IntStream.range(0, ENROLLMENT_MONTHS)
                .mapToObj(offset -> start.plusMonths(offset))
                .map(month -> new EnrollmentPoint(month.toString(), counts.getOrDefault(month, 0L)))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CourseDistribution> getCourseDistribution() {
        Map<Long, Long> counts = new HashMap<>();
        for (Object[] row : studentRepository.countStudentsByCourse()) {
            counts.put((Long) row[0], ((Number) row[1]).longValue());
        }

        return courseRepository.findAllByOrderByNameAsc().stream()
                .map(course -> new CourseDistribution(
                        course.getName(),
                        course.getCode(),
                        counts.getOrDefault(course.getId(), 0L)))
                .toList();
    }
}
