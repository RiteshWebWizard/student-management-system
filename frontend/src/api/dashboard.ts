import type { CourseDistribution, DashboardStats, EnrollmentPoint } from '../types';
import { api } from './client';

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const { data } = await api.get<DashboardStats>('/dashboard/stats');
  return data;
}

export async function fetchEnrollmentTrend(): Promise<EnrollmentPoint[]> {
  const { data } = await api.get<EnrollmentPoint[]>('/dashboard/enrollment');
  return data;
}

export async function fetchCourseDistribution(): Promise<CourseDistribution[]> {
  const { data } = await api.get<CourseDistribution[]>('/dashboard/course-distribution');
  return data;
}
