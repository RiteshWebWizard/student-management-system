package com.sms.config;

import com.sms.dto.StudentRequest;
import com.sms.entity.AdminUser;
import com.sms.entity.Course;
import com.sms.entity.CourseStatus;
import com.sms.entity.Gender;
import com.sms.entity.StudentStatus;
import com.sms.repository.AdminUserRepository;
import com.sms.repository.CourseRepository;
import com.sms.repository.StudentRepository;
import com.sms.service.StudentService;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final AdminUserRepository adminUserRepository;
    private final CourseRepository courseRepository;
    private final StudentRepository studentRepository;
    private final StudentService studentService;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.username:admin}")
    private String adminUsername;

    @Value("${app.admin.password:Admin@12345}")
    private String adminPassword;

    @Value("${app.admin.full-name:System Administrator}")
    private String adminFullName;

    @Value("${app.seed-data:true}")
    private boolean seedData;

    public DataInitializer(AdminUserRepository adminUserRepository,
                           CourseRepository courseRepository,
                           StudentRepository studentRepository,
                           StudentService studentService,
                           PasswordEncoder passwordEncoder) {
        this.adminUserRepository = adminUserRepository;
        this.courseRepository = courseRepository;
        this.studentRepository = studentRepository;
        this.studentService = studentService;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!adminUserRepository.existsByUsernameIgnoreCase(adminUsername)) {
            AdminUser admin = new AdminUser();
            admin.setUsername(adminUsername.toLowerCase(Locale.ROOT));
            admin.setPassword(passwordEncoder.encode(adminPassword));
            admin.setFullName(adminFullName);
            admin.setRole("ADMIN");
            adminUserRepository.save(admin);
            log.info("Created administrator account '{}'. Change the default password after first login.", adminUsername);
        }

        if (!seedData) {
            return;
        }
        if (courseRepository.count() == 0) {
            seedCourses();
        }
        if (studentRepository.count() == 0) {
            seedStudents();
        }
    }

    private void seedCourses() {
        createCourse("Computer Science", "CS-101",
                "Core software engineering, algorithms, data structures and operating systems.", 36, CourseStatus.ACTIVE);
        createCourse("Data Science", "DS-201",
                "Statistics, data analysis, machine learning foundations and visualisation.", 24, CourseStatus.ACTIVE);
        createCourse("Web Development", "WD-301",
                "Modern front-end and back-end development with databases and deployment.", 12, CourseStatus.ACTIVE);
        createCourse("Cybersecurity", "CY-401",
                "Network security, ethical hacking, risk assessment and secure systems.", 18, CourseStatus.ACTIVE);
        createCourse("Artificial Intelligence", "AI-501",
                "Machine learning, deep learning, natural language processing and ethics.", 30, CourseStatus.ACTIVE);
        createCourse("Business Administration", "BA-601",
                "Management, finance, marketing and organisational strategy.", 24, CourseStatus.INACTIVE);
        log.info("Seeded {} demo courses.", courseRepository.count());
    }

    private void createCourse(String name, String code, String description, int durationMonths, CourseStatus status) {
        Course course = new Course();
        course.setName(name);
        course.setCode(code);
        course.setDescription(description);
        course.setDurationMonths(durationMonths);
        course.setStatus(status);
        courseRepository.save(course);
    }

    private void seedStudents() {
        String[][] people = {
                {"Aarav Sharma", "aarav.sharma@example.com", "MALE", "CS-101"},
                {"Priya Nair", "priya.nair@example.com", "FEMALE", "CS-101"},
                {"Daniel Okafor", "daniel.okafor@example.com", "MALE", "DS-201"},
                {"Sofia Martinez", "sofia.martinez@example.com", "FEMALE", "WD-301"},
                {"Liam O'Connor", "liam.oconnor@example.com", "MALE", "CY-401"},
                {"Chen Wei", "chen.wei@example.com", "MALE", "AI-501"},
                {"Fatima Al-Sayed", "fatima.alsayed@example.com", "FEMALE", "AI-501"},
                {"Noah Bennett", "noah.bennett@example.com", "MALE", "CS-101"},
                {"Ananya Iyer", "ananya.iyer@example.com", "FEMALE", "AI-501"},
                {"Lucas Silva", "lucas.silva@example.com", "MALE", "WD-301"},
                {"Maya Patel", "maya.patel@example.com", "FEMALE", "DS-201"},
                {"Ethan Brown", "ethan.brown@example.com", "MALE", "CY-401"},
                {"Isabella Rossi", "isabella.rossi@example.com", "FEMALE", "WD-301"},
                {"Kwame Mensah", "kwame.mensah@example.com", "MALE", "CS-101"},
                {"Hana Sato", "hana.sato@example.com", "FEMALE", "AI-501"},
                {"Omar Haddad", "omar.haddad@example.com", "MALE", "DS-201"},
                {"Emily Carter", "emily.carter@example.com", "FEMALE", "CS-101"},
                {"Rajesh Kumar", "rajesh.kumar@example.com", "MALE", "WD-301"},
                {"Zara Khan", "zara.khan@example.com", "FEMALE", "CY-401"},
                {"Marco Bianchi", "marco.bianchi@example.com", "MALE", "AI-501"},
                {"Ava Wilson", "ava.wilson@example.com", "FEMALE", "DS-201"},
                {"Samuel Johnson", "samuel.johnson@example.com", "MALE", "CS-101"},
                {"Leila Hosseini", "leila.hosseini@example.com", "FEMALE", "WD-301"},
                {"Victor Nguyen", "victor.nguyen@example.com", "MALE", "CY-401"}
        };

        List<Course> courses = courseRepository.findAllByOrderByNameAsc();

        for (int i = 0; i < people.length; i++) {
            String[] person = people[i];
            Long courseId = courses.stream()
                    .filter(course -> course.getCode().equals(person[3]))
                    .map(Course::getId)
                    .findFirst()
                    .orElse(courses.get(0).getId());

            StudentStatus status = i % 9 == 3 ? StudentStatus.INACTIVE
                    : i % 11 == 5 ? StudentStatus.SUSPENDED
                    : i % 7 == 6 ? StudentStatus.GRADUATED
                    : StudentStatus.ACTIVE;

            StudentRequest request = new StudentRequest(
                    String.format("STU-2026-%03d", i + 1),
                    person[0],
                    person[1],
                    String.format("+1 555 %04d", 100 + i),
                    18 + (i % 9),
                    Gender.valueOf(person[2]),
                    courseId,
                    LocalDate.now().minusMonths(i % 7).minusDays(i),
                    status);
            studentService.create(request);
        }

        log.info("Seeded {} demo students.", studentRepository.count());
    }
}
