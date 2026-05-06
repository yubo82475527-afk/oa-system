import { api } from './client';
import type { Approval } from '@/types';

export const approvalsApi = {
  getMyApprovals: (status?: string) =>
    api.get<Approval[]>(`/approvals/my${status ? `?status=${status}` : ''}`),

  getApprovalsToApprove: (status?: string) =>
    api.get<Approval[]>(`/approvals/to-approve${status ? `?status=${status}` : ''}`),

  createApproval: (data: {
    type: string;
    start_date: string;
    end_date: string;
    reason: string;
  }) => api.post<Approval>('/approvals', data),

  getApprovalById: (id: string) =>
    api.get<Approval>(`/approvals/${id}`),

  approveApproval: (id: string, data: {
    approve_result: string;
    approve_note: string;
  }) => api.put<Approval>(`/approvals/${id}/approve`, data),
};
