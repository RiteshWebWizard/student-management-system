export type StudentStatus = 'ACTIVE' | 'INACTIVE' | 'GRADUATED' | 'SUSPENDED';
export type CourseStatus = 'ACTIVE' | 'INACTIVE';
export type Gender = 'MALE' | 'FEMALE' | 'OTHER';

export interface CourseSummary {
  id: number;
  name: string;
  code: string;
}

export interface Student {
  id: number;
  studentId: string;
  fullName: string;
  email: string;
  phone: string;
  age: number;
  gender: Gender;
  enrollmentDate: string;
  status: StudentStatus;
  course: CourseSummary;
  createdAt: string;
  updatedAt: string;
}

export interface StudentPayload {
  studentId: string;
  fullName: string;
  email: string;
  phone: string;
  age: number;
  gender: Gender | '';
  courseId: number | '';
  enrollmentDate: string;
  status: StudentStatus;
}

export interface Course {
  id: number;
  name: string;
  code: string;
  description: string;
  durationMonths: number;
  status: CourseStatus;
  studentCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CoursePayload {
  name: string;
  code: string;
  description: string;
  durationMonths: number;
  status: CourseStatus;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface AdminUser {
  id: number;
  username: string;
  fullName: string;
  role: string;
}

export interface ActivityItem {
  id: number;
  type: string;
  message: string;
  performedBy: string;
  createdAt: string;
}

export interface DashboardStats {
  totalStudents: number;
  activeStudents: number;
  totalCourses: number;
  activeCourses: number;
  graduatedStudents: number;
  newStudentsThisMonth: number;
  recentStudents: Student[];
  recentActivity: ActivityItem[];
}

export interface EnrollmentPoint {
  month: string;
  students: number;
}

export interface CourseDistribution {
  course: string;
  code: string;
  students: number;
}

export interface ApiErrorBody {
  timestamp?: string;
  status?: number;
  error?: string;
  message?: string;
  path?: string;
  fieldErrors?: { field: string; message: string }[];
}
