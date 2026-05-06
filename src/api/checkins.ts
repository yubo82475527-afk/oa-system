import { api } from './client';
import type { Checkin } from '@/types';

export interface CheckinHistoryResponse {
  checkins: Checkin[];
  total: number;
  page: number;
  pageSize: number;
}

export const checkinsApi = {
  getTodayCheckins: () => api.get<Checkin[]>('/checkins/today'),

  createCheckin: (data: {
    type: 'work' | 'off';
    location: string;
    photo_url?: string;
  }) => api.post<Checkin>('/checkins', data),

  getCheckinHistory: (page = 1, pageSize = 10) =>
    api.get<CheckinHistoryResponse>(`/checkins/history?page=${page}&pageSize=${pageSize}`),
};
