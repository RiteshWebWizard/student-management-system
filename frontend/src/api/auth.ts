import type { AdminUser } from '../types';
import { api } from './client';

export async function login(username: string, password: string): Promise<AdminUser> {
  const { data } = await api.post<AdminUser>('/auth/login', { username, password });
  return data;
}

export async function fetchCurrentUser(): Promise<AdminUser> {
  const { data } = await api.get<AdminUser>('/auth/me');
  return data;
}

export async function logout(): Promise<void> {
  await api.post('/auth/logout');
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<string> {
  const { data } = await api.put<{ message: string }>('/auth/password', { currentPassword, newPassword });
  return data.message;
}
