-- Optional sample students for MySQL.
-- Run database/schema.sql first. The application can also seed these records
-- automatically on first startup (APP_SEED_DATA=true) when the students table is empty.

USE student_management;

INSERT IGNORE INTO students
    (student_id, full_name, email, phone, age, gender, enrollment_date, status, course_id, created_at, updated_at)
VALUES
('STU-2026-001', 'Aarav Sharma', 'aarav.sharma@example.com', '+1 555 0100', 18, 'MALE', DATE_SUB(CURDATE(), INTERVAL 5 DAY), 'ACTIVE',
 (SELECT id FROM courses WHERE code = 'CS-101'), NOW(6), NOW(6)),
('STU-2026-002', 'Priya Nair', 'priya.nair@example.com', '+1 555 0101', 19, 'FEMALE', DATE_SUB(CURDATE(), INTERVAL 20 DAY), 'ACTIVE',
 (SELECT id FROM courses WHERE code = 'CS-101'), NOW(6), NOW(6)),
('STU-2026-003', 'Daniel Okafor', 'daniel.okafor@example.com', '+1 555 0102', 20, 'MALE', DATE_SUB(CURDATE(), INTERVAL 35 DAY), 'ACTIVE',
 (SELECT id FROM courses WHERE code = 'DS-201'), NOW(6), NOW(6)),
('STU-2026-004', 'Sofia Martinez', 'sofia.martinez@example.com', '+1 555 0103', 21, 'FEMALE', DATE_SUB(CURDATE(), INTERVAL 50 DAY), 'INACTIVE',
 (SELECT id FROM courses WHERE code = 'WD-301'), NOW(6), NOW(6)),
('STU-2026-005', 'Liam O''Connor', 'liam.oconnor@example.com', '+1 555 0104', 22, 'MALE', DATE_SUB(CURDATE(), INTERVAL 65 DAY), 'ACTIVE',
 (SELECT id FROM courses WHERE code = 'CY-401'), NOW(6), NOW(6)),
('STU-2026-006', 'Chen Wei', 'chen.wei@example.com', '+1 555 0105', 23, 'MALE', DATE_SUB(CURDATE(), INTERVAL 80 DAY), 'ACTIVE',
 (SELECT id FROM courses WHERE code = 'AI-501'), NOW(6), NOW(6)),
('STU-2026-007', 'Fatima Al-Sayed', 'fatima.alsayed@example.com', '+1 555 0106', 24, 'FEMALE', DATE_SUB(CURDATE(), INTERVAL 95 DAY), 'SUSPENDED',
 (SELECT id FROM courses WHERE code = 'AI-501'), NOW(6), NOW(6)),
('STU-2026-008', 'Noah Bennett', 'noah.bennett@example.com', '+1 555 0107', 25, 'MALE', DATE_SUB(CURDATE(), INTERVAL 110 DAY), 'ACTIVE',
 (SELECT id FROM courses WHERE code = 'CS-101'), NOW(6), NOW(6)),
('STU-2026-009', 'Ananya Iyer', 'ananya.iyer@example.com', '+1 555 0108', 26, 'FEMALE', DATE_SUB(CURDATE(), INTERVAL 125 DAY), 'GRADUATED',
 (SELECT id FROM courses WHERE code = 'AI-501'), NOW(6), NOW(6)),
('STU-2026-010', 'Lucas Silva', 'lucas.silva@example.com', '+1 555 0109', 18, 'MALE', DATE_SUB(CURDATE(), INTERVAL 140 DAY), 'ACTIVE',
 (SELECT id FROM courses WHERE code = 'WD-301'), NOW(6), NOW(6));
