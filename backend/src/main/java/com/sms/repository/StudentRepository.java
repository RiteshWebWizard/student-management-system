package com.sms.repository;

import com.sms.entity.Student;
import com.sms.entity.StudentStatus;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface StudentRepository extends JpaRepository<Student, Long>, JpaSpecificationExecutor<Student> {

    boolean existsByStudentIdIgnoreCase(String studentId);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByStudentIdIgnoreCaseAndIdNot(String studentId, Long id);

    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);

    boolean existsByCourseId(Long courseId);

    long countByStatus(StudentStatus status);

    long countByEnrollmentDateGreaterThanEqual(LocalDate date);

    List<Student> findTop5ByOrderByCreatedAtDesc();

    List<Student> findByEnrollmentDateGreaterThanEqual(LocalDate date);

    @Query("select s.course.id, count(s) from Student s group by s.course.id")
    List<Object[]> countStudentsByCourse();

    @Query("select count(s) from Student s where s.course.id = :courseId")
    long countByCourse(@Param("courseId") Long courseId);
}
