import { api } from './client';
import type { User } from '@/types';

export const usersApi = {
  getUsers: (department?: string) =>
    api.get<User[]>(`/users${department && department !== 'all' ? `?department=${department}` : ''}`),

  getUserById: (id: string) => api.get<User>(`/users/${id}`),

  createUser: (data: {
    name: string;
    employee_id: string;
    department: string;
    position: string;
    phone?: string;
    role?: string;
  }) => api.post<User>('/users', data),
};
