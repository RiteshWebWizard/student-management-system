package com.sms.controller;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sms.dto.StudentRequest;
import com.sms.entity.Course;
import com.sms.entity.CourseStatus;
import com.sms.entity.Gender;
import com.sms.entity.StudentStatus;
import com.sms.repository.CourseRepository;
import java.time.LocalDate;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class StudentControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private CourseRepository courseRepository;

    private Long courseId;

    @BeforeEach
    void setUp() {
        Course course = new Course();
        course.setName("Test Course " + System.nanoTime());
        course.setCode("TC-" + (System.nanoTime() % 100000));
        course.setDescription("Course created for API integration tests.");
        course.setDurationMonths(12);
        course.setStatus(CourseStatus.ACTIVE);
        courseId = courseRepository.save(course).getId();
    }

    private StudentRequest request(String studentId, String email) {
        return new StudentRequest(studentId, "Test Student", email, "+1 555 0123", 20,
                Gender.OTHER, courseId, LocalDate.now().minusDays(1), StudentStatus.ACTIVE);
    }

    @Test
    void unauthenticatedRequestIsRejectedWithJson() throws Exception {
        mockMvc.perform(get("/api/students"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message").value("Authentication is required."));
    }

    @Test
    void createReadUpdateDeleteFlow() throws Exception {
        String body = objectMapper.writeValueAsString(request("STU-T-001", "flow@example.com"));

        String response = mockMvc.perform(post("/api/students")
                        .with(user("admin").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.studentId").value("STU-T-001"))
                .andReturn().getResponse().getContentAsString();

        long id = objectMapper.readTree(response).get("id").asLong();

        mockMvc.perform(get("/api/students/" + id).with(user("admin").roles("ADMIN")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("flow@example.com"));

        mockMvc.perform(get("/api/students")
                        .param("search", "flow@example")
                        .with(user("admin").roles("ADMIN")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(1)))
                .andExpect(jsonPath("$.totalElements").value(1));

        mockMvc.perform(delete("/api/students/" + id).with(user("admin").roles("ADMIN")))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/students/" + id).with(user("admin").roles("ADMIN")))
                .andExpect(status().isNotFound());
    }

    @Test
    void duplicateStudentIdReturnsConflict() throws Exception {
        String body = objectMapper.writeValueAsString(request("STU-T-002", "first@example.com"));
        mockMvc.perform(post("/api/students")
                        .with(user("admin").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated());

        String duplicate = objectMapper.writeValueAsString(request("STU-T-002", "second@example.com"));
        mockMvc.perform(post("/api/students")
                        .with(user("admin").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(duplicate))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("already registered")));
    }

    @Test
    void validationErrorsReturnFieldDetails() throws Exception {
        StudentRequest invalid = new StudentRequest("x", "A", "not-an-email", "abc", 12,
                Gender.MALE, courseId, LocalDate.now().plusDays(5), StudentStatus.ACTIVE);

        mockMvc.perform(post("/api/students")
                        .with(user("admin").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalid)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors", hasSize(greaterThanOrEqualTo(5))));
    }

    @Test
    void paginationAndFiltersWork() throws Exception {
        mockMvc.perform(post("/api/students")
                .with(user("admin").roles("ADMIN"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request("STU-T-003", "page@example.com"))))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/students")
                        .param("page", "0")
                        .param("size", "5")
                        .param("status", "ACTIVE")
                        .param("courseId", String.valueOf(courseId))
                        .param("sortBy", "studentId")
                        .param("direction", "asc")
                        .with(user("admin").roles("ADMIN")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.size").value(5))
                .andExpect(jsonPath("$.content[0].studentId").value("STU-T-003"));
    }
}
