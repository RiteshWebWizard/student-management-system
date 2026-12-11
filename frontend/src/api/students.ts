import type { PageResponse, Student, StudentPayload, StudentStatus } from '../types';
import { api } from './client';

export interface StudentQuery {
  search?: string;
  courseId?: number | '';
  status?: StudentStatus | '';
  page?: number;
  size?: number;
  sortBy?: string;
  direction?: 'asc' | 'desc';
}

export async function fetchStudents(query: StudentQuery): Promise<PageResponse<Student>> {
  const params: Record<string, string | number> = {
    page: query.page ?? 0,
    size: query.size ?? 10,
    sortBy: query.sortBy ?? 'createdAt',
    direction: query.direction ?? 'desc',
  };
  if (query.search?.trim()) params.search = query.search.trim();
  if (query.courseId) params.courseId = query.courseId;
  if (query.status) params.status = query.status;

  const { data } = await api.get<PageResponse<Student>>('/students', { params });
  return data;
}

export async function fetchStudent(id: number): Promise<Student> {
  const { data } = await api.get<Student>(`/students/${id}`);
  return data;
}

export async function createStudent(payload: StudentPayload): Promise<Student> {
  const { data } = await api.post<Student>('/students', payload);
  return data;
}

export async function updateStudent(id: number, payload: StudentPayload): Promise<Student> {
  const { data } = await api.put<Student>(`/students/${id}`, payload);
  return data;
}

export async function deleteStudent(id: number): Promise<void> {
  await api.delete(`/students/${id}`);
}
