import { api } from './client';
import type { Notice } from '@/types';

export const noticesApi = {
  getNotices: () => api.get<Notice[]>('/notices'),

  getNoticeById: (id: string) => api.get<Notice>(`/notices/${id}`),

  createNotice: (data: { title: string; content: string }) =>
    api.post<Notice>('/notices', data),
};
