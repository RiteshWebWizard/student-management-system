import type { Course, CoursePayload } from '../types';
import { api } from './client';

export async function fetchCourses(): Promise<Course[]> {
  const { data } = await api.get<Course[]>('/courses');
  return data;
}

export async function createCourse(payload: CoursePayload): Promise<Course> {
  const { data } = await api.post<Course>('/courses', payload);
  return data;
}

export async function updateCourse(id: number, payload: CoursePayload): Promise<Course> {
  const { data } = await api.put<Course>(`/courses/${id}`, payload);
  return data;
}

export async function deleteCourse(id: number): Promise<void> {
  await api.delete(`/courses/${id}`);
}
