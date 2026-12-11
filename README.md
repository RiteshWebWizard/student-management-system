# Student Management System

[![CI](https://github.com/RiteshWebWizard/student-management-system/actions/workflows/ci.yml/badge.svg)](https://github.com/RiteshWebWizard/student-management-system/actions/workflows/ci.yml)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.5-6DB33F?logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)](https://www.mysql.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A full-stack administrative dashboard for managing student records, courses and enrollment. The
backend is a layered Spring Boot REST API secured with Spring Security. The frontend is a React and
TypeScript single-page application styled with Tailwind CSS.

![Dashboard](docs/screenshots/dashboard.png)

## Table of contents

1. [Project overview](#project-overview)
2. [Features](#features)
3. [Technology stack](#technology-stack)
4. [Architecture](#architecture)
5. [Database schema](#database-schema)
6. [Installation](#installation)
7. [Running the backend](#running-the-backend)
8. [Running the frontend](#running-the-frontend)
9. [API documentation](#api-documentation)
10. [Demo credentials](#demo-credentials)
11. [Testing](#testing)
12. [Screenshots](#screenshots)
13. [Configuration reference](#configuration-reference)
14. [Future improvements](#future-improvements)

## Project overview

The Student Management System lets an administrator:

- See key metrics and charts on one dashboard.
- Search, filter, sort and page through the student directory.
- Create, read, update and delete student records.
- Create, read, update and delete courses.
- See how many students are enrolled in each course.
- Sign in with a BCrypt-hashed administrator account and sign out again.

All data is stored in a relational database. The frontend has no hard-coded records: every table,
chart and counter is loaded from the REST API.

## Features

### Dashboard
- Total students, active students, total courses and graduated students.
- New registrations this month and active course count.
- Student enrollment area chart for the last six months (Recharts).
- Course distribution donut chart with per-course student counts.
- Recently registered students and a recent activity timeline.

### Students
- Search by name, student ID or email (debounced).
- Filter by course and by status.
- Sort by name, student ID, enrollment date or registration date, ascending or descending.
- Server-side pagination with a visible result range.
- Loading skeletons, empty states and error states.
- View, edit and delete actions with a confirmation dialog.
- Full student form with client-side and server-side validation.
- Duplicate student ID and email are rejected with a clear message.
- Student profile page with complete details and enrollment summary.

### Courses
- Course cards with enrollment counts and duration.
- Create and edit courses in an accessible modal.
- Delete protection: a course with enrolled students cannot be deleted.
- Active and inactive course handling.

### Security
- Real server-side authentication with Spring Security.
- Login uses an `AuthenticationManager` and an HTTP session (`JSESSIONID`).
- Passwords are stored as BCrypt hashes.
- All `/api/**` endpoints except `/api/auth/login` and `/api/health` require authentication.
- Logout invalidates the session server-side.
- Unauthorized API calls return a JSON `401` response, not a redirect.
- The frontend calls `/api/auth/me` on start; protected routes are only rendered after it succeeds.
- Password change endpoint verifies the current password before saving a new hash.

### Quality
- DTOs for every request and response; entities are not exposed by the API.
- Centralized exception handling with field-level validation errors.
- Service layer owns all business logic; controllers only handle HTTP.
- Duplicate-record handling at the service layer plus database unique constraints.
- Activity log written on every create, update and delete.
- Backend unit and integration tests, frontend component and utility tests.
- Responsive layout for desktop, tablet and mobile.

## Technology stack

| Layer | Technology |
| --- | --- |
| Backend language | Java 17+ |
| Backend framework | Spring Boot 3.5 |
| Web | Spring Web (REST), Spring Validation |
| Persistence | Spring Data JPA, Hibernate ORM |
| Security | Spring Security, BCrypt, HTTP session |
| Database | MySQL 8 (primary), H2 file database (fallback) |
| Build | Maven |
| Frontend | React 19, TypeScript, Vite |
| Styling | Tailwind CSS 4 |
| Icons | Lucide React |
| Charts | Recharts |
| HTTP | Axios |
| Backend tests | JUnit 5, Mockito, Spring Boot Test, MockMvc |
| Frontend tests | Vitest, React Testing Library |

## Architecture

```
Browser (React + Vite)
        │  JSON over HTTP, same-origin /api (Vite dev proxy)
        ▼
Spring Security filter chain
        │  session authentication
        ▼
Controller  →  Service  →  Repository  →  Database
  DTOs        business     Spring Data      MySQL / H2
              rules        JPA
```

Request flow for a protected API call:

1. The browser sends the `JSESSIONID` cookie with the request.
2. Spring Security restores the session context. If it is missing or expired, the request receives
   a JSON `401` and stops here.
3. The controller validates the request body and delegates to a service.
4. The service applies business rules, checks duplicates and calls repositories.
5. JPA persists the change and the service records an activity entry.
6. The controller returns a response DTO with the correct HTTP status code.

Backend package layout:

```
com.sms
├── config        Security configuration, CORS, demo data initializer
├── controller    REST controllers (HTTP only)
├── dto           Requests, responses, pagination, errors
├── entity        Student, Course, AdminUser, Activity
├── exception     Typed exceptions and the global handler
├── repository    Spring Data repositories and JPA specifications
├── security      UserDetailsService
└── service       Business logic and activity logging
```

Frontend layout:

```
src
├── api          Axios client and endpoint modules
├── components   Badges, dialogs, pagination, form fields, skeletons
├── context      Auth and toast providers
├── hooks        useDebounce
├── layouts      Sidebar and top bar layout
├── pages        Login, Dashboard, Students, Student form/profile, Courses, Settings
├── test         Vitest setup and component tests
├── types        Shared TypeScript types
└── utils        Date and text formatting
```

## Database schema

```
courses
  id PK, name UNIQUE, code UNIQUE, description, duration_months, status, created_at, updated_at
      │ 1
      │
      │ N
students
  id PK, student_id UNIQUE, full_name, email UNIQUE, phone, age, gender,
  enrollment_date, status, course_id FK → courses.id, created_at, updated_at

admin_users
  id PK, username UNIQUE, password (BCrypt), full_name, role, created_at

activities
  id PK, type, message, performed_by, created_at
```

- One course has many students. One student belongs to exactly one course.
- A course with enrolled students cannot be deleted (business rule and FK restriction).
- Student IDs and email addresses are unique at both the service and database level.
- Status fields use enum strings: students are `ACTIVE`, `INACTIVE`, `GRADUATED` or `SUSPENDED`;
  courses are `ACTIVE` or `INACTIVE`.

The explicit MySQL schema is in [`database/schema.sql`](database/schema.sql). Optional sample
students are in [`database/sample-students.sql`](database/sample-students.sql). Hibernate creates the
same tables automatically on first start (`ddl-auto=update`), so the SQL is optional for local
development.

## Installation

### Requirements

- Java 17 or newer (JDK 25 is also supported)
- Maven 3.9+
- Node.js 20+ and npm
- MySQL 8 (optional if you use the H2 fallback)

### Clone and configure

```bash
git clone <your-repository-url>
cd student-management-system
cp .env.example .env
```

Edit `.env` and set strong values, or export the variables in your shell. Never commit `.env`.

## Running the backend

### Option A - MySQL (primary target)

1. Create the database and tables:

   ```bash
   mysql -u root -p < database/schema.sql
   ```

2. Set the database variables:

   ```bash
   export DB_URL="jdbc:mysql://localhost:3306/student_management?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
   export DB_USERNAME=root
   export DB_PASSWORD=your-password
   export SPRING_PROFILES_ACTIVE=mysql
   ```

   On Windows PowerShell use `$env:DB_PASSWORD="your-password"` instead.

3. Start the API:

   ```bash
   cd backend
   mvn spring-boot:run
   ```

The API starts on `http://localhost:8080`. Demo courses, students and the administrator account are
created on first start when `APP_SEED_DATA=true` and the tables are empty.

### Option B - H2 fallback (no MySQL server)

```bash
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=h2
```

Data is stored in `backend/data/smsdb.mv.db` and persists across restarts. Set
`SPRING_PROFILES_ACTIVE=h2` to make this the default. MySQL remains the default profile.

### Build a runnable JAR

```bash
cd backend
mvn clean package
java -jar target/student-management-backend-1.0.0.jar
```

To stop the app press `Ctrl+C`.

## Running the frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://127.0.0.1:5173`. The Vite dev proxy forwards `/api` to `http://127.0.0.1:8080`, so the
session cookie is same-origin and works without extra CORS setup.

Production build:

```bash
cd frontend
npm run build
npm run preview
```

For production, serve `dist/` behind the same origin as the API (or set `CORS_ALLOWED_ORIGINS` to
your frontend origin and configure the API base URL). The application uses a session cookie, so a
same-site deployment is recommended.

## API documentation

Base path: `/api`. All endpoints except login and health require a valid session cookie.

### Authentication

| Method | Endpoint | Description | Success |
| --- | --- | --- | --- |
| POST | `/auth/login` | Sign in with `{ "username", "password" }` | `200` with the admin profile |
| GET | `/auth/me` | Current administrator | `200` |
| POST | `/auth/logout` | Invalidate the session | `200` |
| PUT | `/auth/password` | Change password with `{ "currentPassword", "newPassword" }` | `200` |
| GET | `/health` | Public health check | `200` |

### Students

| Method | Endpoint | Description | Success |
| --- | --- | --- | --- |
| GET | `/students` | Paginated, filtered student list | `200` |
| GET | `/students/{id}` | One student | `200` |
| POST | `/students` | Create a student | `201` |
| PUT | `/students/{id}` | Replace a student record | `200` |
| DELETE | `/students/{id}` | Delete a student | `204` |

Query parameters for `GET /students`:

| Parameter | Values | Default | Meaning |
| --- | --- | --- | --- |
| `search` | text | – | Matches name, student ID or email (case-insensitive) |
| `courseId` | number | – | Filter by course |
| `status` | `ACTIVE`, `INACTIVE`, `GRADUATED`, `SUSPENDED` | – | Filter by status |
| `page` | 0-based number | `0` | Page index |
| `size` | 1–100 | `10` | Page size |
| `sortBy` | `name`, `studentId`, `email`, `status`, `enrollmentDate`, `createdAt` | `createdAt` | Sort field |
| `direction` | `asc`, `desc` | `desc` | Sort direction |

Example:

```
GET /api/students?search=priya&courseId=1&status=ACTIVE&page=0&size=8&sortBy=name&direction=asc
```

Student request body:

```json
{
  "studentId": "STU-2026-101",
  "fullName": "Ada Lovelace",
  "email": "ada.lovelace@example.com",
  "phone": "+1 555 0199",
  "age": 22,
  "gender": "FEMALE",
  "courseId": 1,
  "enrollmentDate": "2026-09-01",
  "status": "ACTIVE"
}
```

Validation rules: student ID 4–20 letters/numbers/hyphens, name 3–100 characters, valid email,
phone 7–20 characters, age 15–100, gender `MALE`/`FEMALE`/`OTHER`, enrollment date not in the future,
status required. Course ID must exist. Student ID and email must be unique.

### Courses

| Method | Endpoint | Description | Success |
| --- | --- | --- | --- |
| GET | `/courses` | All courses with student counts | `200` |
| GET | `/courses/{id}` | One course with its student count | `200` |
| POST | `/courses` | Create a course | `201` |
| PUT | `/courses/{id}` | Update a course | `200` |
| DELETE | `/courses/{id}` | Delete a course (only if empty) | `204` |

Course request body:

```json
{
  "name": "Mobile Development",
  "code": "MD-701",
  "description": "Cross-platform mobile application development.",
  "durationMonths": 9,
  "status": "ACTIVE"
}
```

### Dashboard

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/dashboard/stats` | Totals, recent students and recent activity |
| GET | `/dashboard/enrollment` | Monthly enrollment for the last six months |
| GET | `/dashboard/course-distribution` | Student count per course |

### Status codes and errors

| Status | When |
| --- | --- |
| `200` | Successful read or update |
| `201` | Resource created |
| `204` | Resource deleted |
| `400` | Validation failure, malformed body or invalid query value |
| `401` | Not signed in or invalid credentials |
| `404` | Student or course not found |
| `409` | Duplicate student ID/email, duplicate course code/name, course still has students |
| `500` | Unexpected server error (details are logged, not returned) |

Error response shape:

```json
{
  "timestamp": "2026-12-11T17:13:14Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed. Check the highlighted fields.",
  "path": "/api/students",
  "fieldErrors": [
    { "field": "email", "message": "Enter a valid email address" }
  ]
}
```

### Try it with curl

```bash
curl -c cookies.txt -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"Admin@12345"}' \
  http://localhost:8080/api/auth/login

curl -b cookies.txt http://localhost:8080/api/students?size=5
```

## Demo credentials

On first startup the backend creates one administrator account from these environment variables:

| Variable | Default |
| --- | --- |
| `APP_ADMIN_USERNAME` | `admin` |
| `APP_ADMIN_PASSWORD` | `Admin@12345` |
| `APP_ADMIN_FULL_NAME` | `System Administrator` |

The password is hashed with BCrypt before it is stored. The default exists only for local demo use:
set your own `APP_ADMIN_PASSWORD` before deploying, sign in, and change the password in **Settings**.
The demo password is not stored in source code beyond the documented default fallback.

To reset the demo data, stop the backend, delete `backend/data/` (H2) or drop the MySQL schema, and
start again with `APP_SEED_DATA=true`.

## Testing

Backend (13 tests: service unit tests, controller integration tests, authentication tests):

```bash
cd backend
mvn test
```

Frontend (component and utility tests):

```bash
cd frontend
npm test
```

Builds:

```bash
cd backend && mvn clean package
cd frontend && npm run build
```

Verified during development:

- Backend compile and all tests pass on Java 25 with Spring Boot 3.5.
- Frontend TypeScript build and Vitest tests pass.
- Login, logout, session protection, student CRUD, course CRUD, duplicate handling, validation,
  search, filtering and pagination were exercised against the running API.
- A student created in the browser was still present after stopping and restarting the backend
  (H2 file database).
- MySQL was not available on the development machine, so the H2 fallback was used for the live
  checks. The MySQL profile and schema script are provided but were not executed here.

## Screenshots

| Dashboard | Students |
| --- | --- |
| ![Dashboard overview](docs/screenshots/dashboard.png) | ![Student directory](docs/screenshots/students.png) |

| Courses | Login |
| --- | --- |
| ![Course cards](docs/screenshots/courses.png) | ![Login screen](docs/screenshots/login.png) |

Screenshots are taken from the running application with demo data.

## Configuration reference

| Variable | Default | Purpose |
| --- | --- | --- |
| `SPRING_PROFILES_ACTIVE` | `mysql` | `mysql` or `h2` |
| `DB_URL` | MySQL localhost URL | JDBC connection string |
| `DB_USERNAME` | `root` | Database user |
| `DB_PASSWORD` | empty | Database password |
| `SERVER_PORT` | `8080` | API port |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated allowed origins |
| `APP_ADMIN_USERNAME` | `admin` | Initial administrator username |
| `APP_ADMIN_PASSWORD` | `Admin@12345` | Initial administrator password (BCrypt hashed) |
| `APP_ADMIN_FULL_NAME` | `System Administrator` | Display name |
| `APP_SEED_DATA` | `true` | Seed demo courses and students when tables are empty |

Files:

- `backend/src/main/resources/application.yml` – default (MySQL) configuration.
- `backend/src/main/resources/application-h2.yml` – H2 fallback profile.
- `backend/src/test/resources/application-test.yml` – in-memory H2 for tests.
- `.env.example` – variable template; never commit real credentials.

## Known limitations

- Authentication is session based. For a multi-instance deployment, add Spring Session with a
  shared store (for example Redis) or switch to stateless tokens.
- CSRF protection is disabled for the JSON API because the session cookie is `SameSite=Lax` and the
  API is consumed by a same-origin SPA. Enable CSRF tokens for a cross-site deployment.
- There is a single administrator role; there is no per-user permission model.
- The course list is not paginated because course volumes are small.
- The dashboard aggregates enrollment dates in Java so it works identically on MySQL and H2.

## Future improvements

- Multiple administrators with role-based permissions and audit history.
- Attendance, grades and semester modules.
- Bulk CSV import/export of student records.
- Email notifications for enrollment and status changes.
- Profile photo uploads and document storage.
- Refresh tokens or OAuth2/OpenID Connect sign-in.
- Docker Compose for MySQL plus the packaged backend and frontend.
- End-to-end browser tests in CI.

## Project structure

```
student-management-system
├── backend
│   ├── pom.xml
│   └── src
│       ├── main/java/com/sms
│       ├── main/resources
│       └── test
├── frontend
│   ├── package.json
│   ├── vite.config.ts
│   ├── index.html
│   └── src
├── database
│   ├── schema.sql
│   └── sample-students.sql
├── docs/screenshots
├── .env.example
├── .gitignore
└── README.md
```

## License

Released under the [MIT License](LICENSE).
