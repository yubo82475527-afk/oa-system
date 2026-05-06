import { api, setToken, clearToken } from './client';
import type { User } from '@/types';

export interface LoginResponse {
  token: string;
  user: User;
}

export const authApi = {
  login: (employee_id: string, password: string) =>
    api.post<LoginResponse>('/auth/login', { employee_id, password }),

  getMe: () => api.get<User>('/auth/me'),
};

export { setToken, clearToken };
