import { useState, useEffect } from 'react';
import { Clock, Calendar, Users, AlertCircle, ChevronRight, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '@/stores/userStore';
import { approvalsApi } from '@/api/approvals';
import { schedulesApi } from '@/api/schedules';
import { noticesApi } from '@/api/notices';
import type { Approval, Schedule, Notice } from '@/types';
import { SHIFT_INFO } from '@/types';
import Avatar from '@/components/Avatar';
import { useLocale } from '@/i18n/LocaleContext';

const quickEntries: Array<{
  icon: typeof Clock;
  key: 'todayCheckin' | 'leaveApply' | 'viewSchedule' | 'employeeSearch';
  path: string;
  color: string;
}> = [
  { icon: Clock, key: 'todayCheckin', path: '/checkin', color: 'bg-blue-500' },
  { icon: AlertCircle, key: 'leaveApply', path: '/leave/apply', color: 'bg-green-500' },
  { icon: Calendar, key: 'viewSchedule', path: '/schedule', color: 'bg-orange-500' },
  { icon: Users, key: 'employeeSearch', path: '/employees', color: 'bg-purple-500' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { user } = useUserStore();
  const { t, locale } = useLocale();
  const [todaySchedule, setTodaySchedule] = useState<Schedule | null>(null);
  const [pendingApprovals, setPendingApprovals] = useState<Approval[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const today = new Date();
      const todayStr = today.toISOString().split('T')[0];
      const [approvals, schedules, noticesData] = await Promise.all([
        approvalsApi.getMyApprovals('pending'),
        schedulesApi.getMySchedule(today.getFullYear(), today.getMonth() + 1),
        noticesApi.getNotices(),
      ]);
      setPendingApprovals(approvals);
      setTodaySchedule(schedules.find(s => s.date === todayStr) || null);
      setNotices(noticesData);
    } catch (err) {
      console.error('Failed to load home data:', err);
    } finally {
      setLoading(false);
    }
  };
  
  const shiftInfo = todaySchedule ? SHIFT_INFO[todaySchedule.shift_type] : null;
  
  const weekdayOptions = { weekday: 'long' as const };
  const today = new Date();
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="bg-gradient-to-br from-primary-600 to-primary-700 text-white px-4 pt-12 pb-8">
        <div className="flex items-center">
          <Avatar name={user?.name || ''} size="lg" />
          <div className="ml-3">
            <h1 className="text-xl font-bold">{t.home.welcome}</h1>
            <p className="text-primary-200 text-sm">{user?.department} · {user?.position}</p>
          </div>
        </div>
        
        <div className="grid grid-cols-4 gap-3 mt-6">
          {quickEntries.map(({ icon: Icon, key, path, color }) => (
            <button
              key={key}
              onClick={() => navigate(path)}
              className="flex flex-col items-center p-3 bg-white/10 backdrop-blur-sm rounded-xl hover:bg-white/20 transition-colors"
            >
              <div className={`${color} p-2 rounded-lg mb-2`}>
                <Icon size={20} className="text-white" />
              </div>
              <span className="text-xs font-medium">{t.home[key]}</span>
            </button>
          ))}
        </div>
      </header>
      
      <div className="px-4 -mt-4">
        <div className="bg-white rounded-2xl shadow-sm p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-800">{t.home.todaySummary}</h2>
            <span className="text-xs text-gray-400">{today.toLocaleDateString(locale === 'zh' ? 'zh-CN' : 'en-US', weekdayOptions)}</span>
          </div>
          
          {shiftInfo && shiftInfo.code !== 'XIU' && (
            <div className="flex items-center mb-3 pb-3 border-b border-gray-100">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: shiftInfo.color }}></div>
              <div className="ml-2 flex-1">
                <p className="font-medium text-gray-800">{shiftInfo.name} {shiftInfo.start_time}-{shiftInfo.end_time}</p>
                <p className="text-xs text-gray-500">{t.home.onDuty} · {t.home.remainingTime}约4小时</p>
              </div>
              <button onClick={() => navigate('/schedule')} className="text-primary-600 text-xs flex items-center">
                {t.common.view} <ChevronRight size={16} />
              </button>
            </div>
          )}
          
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <AlertCircle size={20} className="text-danger" />
              <div className="ml-2">
                <p className="text-sm font-medium text-gray-800">{t.home.pendingApproval}</p>
                <p className="text-xs text-gray-500">{t.home.pendingCount.replace('{count}', String(pendingApprovals.length))}</p>
              </div>
            </div>
            {pendingApprovals.length > 0 && (
              <span className="w-5 h-5 bg-danger text-white text-xs rounded-full flex items-center justify-center font-bold">
                {pendingApprovals.length}
              </span>
            )}
          </div>
          
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
            <div className="flex items-center">
              <Clock size={20} className="text-success" />
              <div className="ml-2">
                <p className="text-sm font-medium text-gray-800">{t.home.checkinStatus}</p>
                <p className="text-xs text-success">{t.home.checkedIn}</p>
              </div>
            </div>
            <button onClick={() => navigate('/checkin')} className="text-primary-600 text-xs flex items-center">
              {t.common.view} <ChevronRight size={16} />
            </button>
          </div>
        </div>
        
        <div className="bg-white rounded-2xl shadow-sm p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center">
              <Bell size={20} className="text-primary-600" />
              <h2 className="font-semibold text-gray-800 ml-2">{t.home.announcements}</h2>
            </div>
            <button className="text-primary-600 text-xs">{t.home.viewAll}</button>
          </div>
          
          <div className="space-y-3">
            {notices.slice(0, 3).map((notice) => (
              <button
                key={notice.id}
                className="w-full text-left p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <h3 className="font-medium text-gray-800 text-sm line-clamp-1">{notice.title}</h3>
                  <span className="text-xs text-gray-400 ml-2">{notice.created_at.split(' ')[0]}</span>
                </div>
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{notice.content}</p>
              </button>
            ))}
            {notices.length === 0 && (
              <p className="text-center text-gray-400 text-sm py-4">{t.approval.noRecords}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
