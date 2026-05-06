import type { User, Approval, Schedule, Checkin, Notice } from '@/types';

export const currentUser: User = {
  id: '1',
  name: '张三',
  employee_id: 'E001',
  department: '客服部',
  position: '客服专员',
  phone: '13800138000',
  avatar: '',
  role: 'employee',
};

export const mockUsers: User[] = [
  { id: '1', name: '张三', employee_id: 'E001', department: '客服部', position: '客服专员', phone: '13800138000', avatar: '', role: 'employee' },
  { id: '2', name: '李四', employee_id: 'E002', department: '客服部', position: '客服主管', phone: '13800138001', avatar: '', role: 'admin' },
  { id: '3', name: '王五', employee_id: 'E003', department: '技术部', position: '前端开发', phone: '13800138002', avatar: '', role: 'employee' },
  { id: '4', name: '赵六', employee_id: 'E004', department: '技术部', position: '后端开发', phone: '13800138003', avatar: '', role: 'employee' },
];

export const mockApprovals: Approval[] = [
  {
    id: '1',
    user_id: '1',
    type: '请假',
    status: 'pending',
    start_date: '2024-01-15',
    end_date: '2024-01-16',
    reason: '家中有事',
    current_node: '部门主管审批',
    approver_id: '2',
    created_at: '2024-01-10 09:00:00',
    updated_at: '2024-01-10 09:00:00',
  },
  {
    id: '2',
    user_id: '1',
    type: '加班',
    status: 'approved',
    start_date: '2024-01-08',
    end_date: '2024-01-08',
    reason: '项目紧急',
    current_node: '已完成',
    approver_id: '2',
    approve_result: 'approved',
    approve_note: '同意加班',
    created_at: '2024-01-07 18:00:00',
    updated_at: '2024-01-07 19:00:00',
  },
  {
    id: '3',
    user_id: '3',
    type: '请假',
    status: 'pending',
    start_date: '2024-01-18',
    end_date: '2024-01-20',
    reason: '探亲',
    current_node: '部门主管审批',
    approver_id: '2',
    created_at: '2024-01-12 10:00:00',
    updated_at: '2024-01-12 10:00:00',
  },
  {
    id: '4',
    user_id: '4',
    type: '补卡',
    status: 'rejected',
    start_date: '2024-01-05',
    end_date: '2024-01-05',
    reason: '忘记打卡',
    current_node: '已完成',
    approver_id: '2',
    approve_result: 'rejected',
    approve_note: '理由不充分',
    created_at: '2024-01-06 09:00:00',
    updated_at: '2024-01-06 10:00:00',
  },
];

const generateSchedules = (): Schedule[] => {
  const schedules: Schedule[] = [];
  const today = new Date();
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  
  const users = ['1', '2', '3', '4'];
  const shiftTypes: ('ZC' | 'BC' | 'WC' | 'XIU')[] = ['ZC', 'BC', 'WC', 'XIU'];
  
  for (const userId of users) {
    let date = new Date(startOfMonth);
    while (date <= endOfMonth) {
      const dateStr = date.toISOString().split('T')[0];
      const dayOfWeek = date.getDay();
      
      let shiftType: 'ZC' | 'BC' | 'WC' | 'XIU';
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        shiftType = Math.random() > 0.7 ? (['ZC', 'BC', 'WC'] as const)[Math.floor(Math.random() * 3)] : 'XIU';
      } else {
        shiftType = shiftTypes[Math.floor(Math.random() * 4)];
      }
      
      const shiftInfo = {
        ZC: { start: '08:00', end: '17:00' },
        BC: { start: '12:00', end: '21:00' },
        WC: { start: '21:00', end: '06:00' },
        XIU: { start: '', end: '' },
      }[shiftType];
      
      schedules.push({
        id: `${userId}-${dateStr}`,
        user_id: userId,
        date: dateStr,
        shift_type: shiftType,
        start_time: shiftInfo.start,
        end_time: shiftInfo.end,
        location: '公司总部',
        remark: '',
      });
      
      date.setDate(date.getDate() + 1);
    }
  }
  
  return schedules;
};

export const mockSchedules = generateSchedules();

export const mockCheckins: Checkin[] = [
  {
    id: '1',
    user_id: '1',
    type: 'work',
    checkin_time: '2024-01-15 08:03:00',
    location: 'XX大厦',
    status: 'normal',
  },
  {
    id: '2',
    user_id: '1',
    type: 'off',
    checkin_time: '2024-01-14 17:05:00',
    location: 'XX大厦',
    status: 'normal',
  },
  {
    id: '3',
    user_id: '1',
    type: 'work',
    checkin_time: '2024-01-14 08:15:00',
    location: 'XX大厦',
    status: 'late',
  },
  {
    id: '4',
    user_id: '1',
    type: 'off',
    checkin_time: '2024-01-13 17:30:00',
    location: 'XX大厦',
    status: 'normal',
  },
];

export const mockNotices: Notice[] = [
  {
    id: '1',
    title: '春节放假通知',
    content: '根据国家法定节假日安排，春节放假时间为2024年2月10日至2月17日，共8天。请各部门做好工作安排。',
    author_id: '2',
    author_name: '李四',
    created_at: '2024-01-10 10:00:00',
  },
  {
    id: '2',
    title: '新员工培训安排',
    content: '本周周五下午2点在会议室A进行新员工培训，请相关人员准时参加。',
    author_id: '2',
    author_name: '李四',
    created_at: '2024-01-08 14:00:00',
  },
  {
    id: '3',
    title: '办公区域调整通知',
    content: '因公司发展需要，办公区域将进行调整，请各部门于本周三前完成搬迁工作。',
    author_id: '2',
    author_name: '李四',
    created_at: '2024-01-05 09:00:00',
  },
];
