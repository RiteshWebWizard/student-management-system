-- Student Management System - MySQL 8 schema
-- Run as a MySQL administrator:
--   mysql -u root -p < database/schema.sql
--
-- Hibernate also creates/updates these tables automatically
-- (spring.jpa.hibernate.ddl-auto=update). This script is provided for
-- explicit setup, review, and environments where automatic DDL is disabled.

CREATE DATABASE IF NOT EXISTS student_management
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_0900_ai_ci;

USE student_management;

CREATE TABLE IF NOT EXISTS courses (
    id              BIGINT       NOT NULL AUTO_INCREMENT,
    name            VARCHAR(120) NOT NULL,
    code            VARCHAR(20)  NOT NULL,
    description     VARCHAR(500) NOT NULL,
    duration_months INT          NOT NULL,
    status          VARCHAR(10)  NOT NULL,
    created_at      DATETIME(6)  NOT NULL,
    updated_at      DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_courses_code UNIQUE (code),
    CONSTRAINT uk_courses_name UNIQUE (name)
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS students (
    id              BIGINT       NOT NULL AUTO_INCREMENT,
    student_id      VARCHAR(20)  NOT NULL,
    full_name       VARCHAR(100) NOT NULL,
    email           VARCHAR(120) NOT NULL,
    phone           VARCHAR(20)  NOT NULL,
    age             INT          NOT NULL,
    gender          VARCHAR(10)  NOT NULL,
    enrollment_date DATE         NOT NULL,
    status          VARCHAR(12)  NOT NULL,
    course_id       BIGINT       NOT NULL,
    created_at      DATETIME(6)  NOT NULL,
    updated_at      DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_students_student_id UNIQUE (student_id),
    CONSTRAINT uk_students_email UNIQUE (email),
    CONSTRAINT fk_students_course FOREIGN KEY (course_id)
        REFERENCES courses (id) ON UPDATE RESTRICT ON DELETE RESTRICT
) ENGINE = InnoDB;

CREATE INDEX IF NOT EXISTS idx_students_course ON students (course_id);
CREATE INDEX IF NOT EXISTS idx_students_status ON students (status);
CREATE INDEX IF NOT EXISTS idx_students_enrollment_date ON students (enrollment_date);

CREATE TABLE IF NOT EXISTS admin_users (
    id         BIGINT       NOT NULL AUTO_INCREMENT,
    username   VARCHAR(60)  NOT NULL,
    password   VARCHAR(100) NOT NULL,
    full_name  VARCHAR(100) NOT NULL,
    role       VARCHAR(20)  NOT NULL,
    created_at DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_admin_users_username UNIQUE (username)
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS activities (
    id           BIGINT       NOT NULL AUTO_INCREMENT,
    type         VARCHAR(30)  NOT NULL,
    message      VARCHAR(255) NOT NULL,
    performed_by VARCHAR(60)  NOT NULL,
    created_at   DATETIME(6)  NOT NULL,
    PRIMARY KEY (id)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------------
-- Sample course data
-- The application also seeds demo data on first start when APP_SEED_DATA=true.
-- The administrator account is created by the application with a BCrypt hash,
-- so its password is never stored in this SQL file.
-- ---------------------------------------------------------------------------
INSERT IGNORE INTO courses (name, code, description, duration_months, status, created_at, updated_at) VALUES
('Computer Science', 'CS-101', 'Core software engineering, algorithms, data structures and operating systems.', 36, 'ACTIVE', NOW(6), NOW(6)),
('Data Science', 'DS-201', 'Statistics, data analysis, machine learning foundations and visualisation.', 24, 'ACTIVE', NOW(6), NOW(6)),
('Web Development', 'WD-301', 'Modern front-end and back-end development with databases and deployment.', 12, 'ACTIVE', NOW(6), NOW(6)),
('Cybersecurity', 'CY-401', 'Network security, ethical hacking, risk assessment and secure systems.', 18, 'ACTIVE', NOW(6), NOW(6)),
('Artificial Intelligence', 'AI-501', 'Machine learning, deep learning, natural language processing and ethics.', 30, 'ACTIVE', NOW(6), NOW(6)),
('Business Administration', 'BA-601', 'Management, finance, marketing and organisational strategy.', 24, 'INACTIVE', NOW(6), NOW(6));
