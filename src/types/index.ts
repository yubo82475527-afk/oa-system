export interface User {
  id: string;
  name: string;
  employee_id: string;
  department: string;
  position: string;
  phone: string;
  avatar: string;
  role: 'employee' | 'admin';
}

export interface Approval {
  id: string;
  user_id: string;
  type: string;
  status: 'pending' | 'approved' | 'rejected';
  start_date: string;
  end_date: string;
  reason: string;
  current_node: string;
  approver_id?: string;
  approve_result?: string;
  approve_note?: string;
  created_at: string;
  updated_at: string;
}

export interface Schedule {
  id: string;
  user_id: string;
  date: string;
  shift_type: 'ZC' | 'BC' | 'WC' | 'XIU' | '-';
  start_time: string;
  end_time: string;
  location: string;
  remark: string;
}

export interface Checkin {
  id: string;
  user_id: string;
  type: 'work' | 'off';
  checkin_time: string;
  location: string;
  photo_url?: string;
  status: 'normal' | 'late' | 'early';
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  author_id: string;
  author_name: string;
  created_at: string;
}

export interface ShiftInfo {
  code: string;
  name: string;
  start_time: string;
  end_time: string;
  color: string;
}

export interface ScheduleStats {
  totalDays: number;
  workDays: number;
  restDays: number;
  attendanceRate: number;
  shiftCounts: {
    ZC: number;
    BC: number;
    WC: number;
    XIU: number;
  };
}

export const SHIFT_INFO: Record<string, ShiftInfo> = {
  ZC: { code: 'ZC', name: '早班', start_time: '08:00', end_time: '17:00', color: '#22c55e' },
  BC: { code: 'BC', name: '中班', start_time: '12:00', end_time: '21:00', color: '#f97316' },
  WC: { code: 'WC', name: '晚班', start_time: '21:00', end_time: '06:00', color: '#6366f1' },
  XIU: { code: 'XIU', name: '休息', start_time: '', end_time: '', color: '#9ca3af' },
  '-': { code: '-', name: '未排班', start_time: '', end_time: '', color: '#d1d5db' },
};
