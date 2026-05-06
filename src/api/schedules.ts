import { api } from './client';
import type { Schedule, ScheduleStats } from '@/types';

export interface ImportResult {
  success: number;
  failed: number;
}

export const schedulesApi = {
  getMySchedule: (year: number, month: number) =>
    api.get<Schedule[]>(`/schedules/my?year=${year}&month=${month}`),

  getScheduleCalendar: (year: number, month: number) =>
    api.get<Schedule[]>(`/schedules/calendar?year=${year}&month=${month}`),

  getScheduleStats: (year: number, month: number) =>
    api.get<ScheduleStats>(`/schedules/stats?year=${year}&month=${month}`),

  createSchedule: (data: {
    user_id: string;
    date: string;
    shift_type: string;
    start_time: string;
    end_time: string;
    location?: string;
    remark?: string;
  }) => api.post<Schedule>('/schedules', data),

  updateSchedule: (id: string, data: {
    shift_type?: string;
    start_time?: string;
    end_time?: string;
    location?: string;
    remark?: string;
  }) => api.put<Schedule>(`/schedules/${id}`, data),

  deleteSchedule: (id: string) => api.delete(`/schedules/${id}`),

  getAllSchedules: (year: number, month: number, department?: string) => {
    const params = new URLSearchParams({ year: String(year), month: String(month) });
    if (department && department !== 'all') params.set('department', department);
    return api.get<Schedule[]>(`/schedules/all?${params.toString()}`);
  },

  importSchedules: (schedules: Array<{
    user_id: string;
    date: string;
    shift_type: string;
    start_time: string;
    end_time: string;
  }>) => api.post<ImportResult>('/schedules/import', { schedules }),
};
