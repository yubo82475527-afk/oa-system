import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import Header from '@/components/Header';
import Avatar from '@/components/Avatar';
import { useUserStore } from '@/stores/userStore';
import { schedulesApi } from '@/api/schedules';
import type { Schedule, ScheduleStats } from '@/types';
import { SHIFT_INFO } from '@/types';
import { useLocale } from '@/i18n/LocaleContext';

export default function SchedulePage() {
  const [activeTab, setActiveTab] = useState<'my' | 'calendar' | 'stats'>('my');
  const [userSchedules, setUserSchedules] = useState<Schedule[]>([]);
  const [calendarSchedules, setCalendarSchedules] = useState<Schedule[]>([]);
  const [stats, setStats] = useState<ScheduleStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [weekOffset, setWeekOffset] = useState(0);
  const { user } = useUserStore();
  const { t, locale } = useLocale();

  const allShiftNames = Object.values(SHIFT_INFO).map(s => s.name);

  useEffect(() => {
    loadData();
  }, [currentYear, currentMonth]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [myData, calendarData, statsData] = await Promise.all([
        schedulesApi.getMySchedule(currentYear, currentMonth),
        schedulesApi.getScheduleCalendar(currentYear, currentMonth),
        schedulesApi.getScheduleStats(currentYear, currentMonth),
      ]);
      setUserSchedules(myData);
      setCalendarSchedules(calendarData);
      setStats(statsData);
    } catch (err) {
      console.error('Failed to load schedules:', err);
    } finally {
      setLoading(false);
    }
  };

  const getMonday = (weekOffset: number) => {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1) + weekOffset * 7;
    const monday = new Date(now);
    monday.setDate(diff);
    return monday;
  };

  const monday = getMonday(weekOffset);

  const getWeekSchedules = () => {
    const week = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      const schedule = userSchedules.find(s => s.date === dateStr);
      week.push({ date: dateStr, day: date.getDate(), schedule });
    }
    return week;
  };

  const getMonthSchedules = () => {
    const year = currentYear;
    const month = currentMonth;
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);
    const startDay = firstDay.getDay();
    const daysInMonth = lastDay.getDate();

    const days = [];
    for (let i = 0; i < startDay; i++) {
      days.push({ date: '', day: 0, schedule: null });
    }
    for (let i = 1; i <= daysInMonth; i++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const schedule = calendarSchedules.find(s => s.date === dateStr);
      days.push({ date: dateStr, day: i, schedule });
    }
    return days;
  };

  const weekdays = locale === 'zh'
    ? ['一', '二', '三', '四', '五', '六', '日']
    : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const prevMonth = () => {
    if (currentMonth === 1) {
      setCurrentMonth(12);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 12) {
      setCurrentMonth(1);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const getShiftColor = (shiftType: string) => {
    if (shiftType === 'XIU') return '#e5e7eb';
    return SHIFT_INFO[shiftType]?.color || '#e5e7eb';
  };

  const getShiftName = (shiftType: string) => {
    return SHIFT_INFO[shiftType]?.name || shiftType;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <Header title={t.schedule.title} />
        <div className="pt-16 flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header title={t.schedule.title} />
      
      <div className="pt-16">
        <div className="flex bg-white border-b border-gray-200">
          {[t.schedule.mySchedule, t.schedule.calendar, t.schedule.stats].map((tab, index) => (
            <button
              key={tab}
              onClick={() => {
                const tabs: Array<'my' | 'calendar' | 'stats'> = ['my', 'calendar', 'stats'];
                setActiveTab(tabs[index]);
              }}
              className={`flex-1 py-3 text-center text-sm font-medium transition-colors ${
                (activeTab === 'my' && index === 0) || (activeTab === 'calendar' && index === 1) || (activeTab === 'stats' && index === 2)
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-500'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'my' && (
          <div className="px-4 py-4">
            <div className="bg-white rounded-2xl p-4 mb-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <Avatar name={user?.name || ''} size="sm" className="mr-3" />
                  <div>
                    <p className="font-medium text-gray-800">{user?.name}</p>
                    <p className="text-xs text-gray-500">{user?.department}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <button 
                    onClick={() => setWeekOffset(weekOffset - 1)} 
                    className="p-2 hover:bg-gray-200 rounded-lg"
                  >
                    <ChevronLeft size={18} className="text-gray-600" />
                  </button>
                  <span className="text-sm font-medium text-gray-700 mx-2">
                    {monday.getMonth() + 1}/{monday.getDate()}
                    {locale === 'zh' ? '周' : ' Week'}
                  </span>
                  <button 
                    onClick={() => setWeekOffset(weekOffset + 1)} 
                    className="p-2 hover:bg-gray-200 rounded-lg"
                  >
                    <ChevronRight size={18} className="text-gray-600" />
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-7 gap-1">
                {getWeekSchedules().map(({ date, day, schedule }) => {
                  const today = new Date().toISOString().split('T')[0];
                  const isToday = date === today;
                  return (
                    <div key={date || day} className="text-center">
                      <span className={`text-xs ${isToday ? 'text-primary-600 font-bold' : 'text-gray-500'}`}>
                        {day}
                      </span>
                      <div
                        className="mt-1 w-full aspect-square rounded-lg flex flex-col items-center justify-center text-xs font-medium"
                        style={{
                          backgroundColor: schedule ? getShiftColor(schedule.shift_type) : '#f9fafb',
                          color: schedule && schedule.shift_type !== 'XIU' ? 'white' : '#6b7280'
                        }}
                      >
                        <span>{schedule ? getShiftName(schedule.shift_type) : '-'}</span>
                        {schedule && schedule.shift_type !== 'XIU' && (
                          <span className="text-[10px] opacity-80">
                            {schedule.start_time}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="bg-white rounded-2xl p-4">
              <h3 className="font-semibold text-gray-800 mb-3">{t.schedule.shiftLegend}</h3>
              <div className="space-y-2">
                {Object.values(SHIFT_INFO).map((shift) => (
                  <div key={shift.code} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                    <div className="flex items-center">
                      <div className="w-4 h-4 rounded-full mr-3" style={{ backgroundColor: shift.color }}></div>
                      <span className="text-sm text-gray-700">{shift.name}</span>
                    </div>
                    <span className="text-sm text-gray-500">{shift.start_time} - {shift.end_time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'calendar' && (
          <div className="px-4 py-4">
            <div className="bg-white rounded-2xl p-4">
              <div className="flex items-center justify-between mb-4">
                <button onClick={prevMonth} className="p-2 hover:bg-gray-200 rounded-lg">
                  <ChevronLeft size={18} className="text-gray-600" />
                </button>
                <div className="flex items-center">
                  <Calendar size={18} className="text-primary-600 mr-2" />
                  <span className="font-semibold text-gray-800">{currentYear}{locale === 'zh' ? '年' : '/'}{currentMonth}{locale === 'zh' ? '月' : ''}</span>
                </div>
                <button onClick={nextMonth} className="p-2 hover:bg-gray-200 rounded-lg">
                  <ChevronRight size={18} className="text-gray-600" />
                </button>
              </div>
              
              <div className="grid grid-cols-7 gap-2 mb-2">
                {weekdays.map(day => (
                  <div key={day} className="text-center text-xs font-medium text-gray-500 py-1">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {getMonthSchedules().map(({ date, day, schedule }, index) => {
                  if (day === 0) return <div key={index} />;
                  const today = new Date().toISOString().split('T')[0];
                  const isToday = date === today;
                  return (
                    <div key={date || index} className="text-center">
                      <div className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center text-xs ${
                        isToday ? 'bg-primary-600 text-white' : 'text-gray-700'
                      }`}>
                        {day}
                      </div>
                      <div
                        className="mt-1 w-full py-1 rounded text-[10px] font-medium truncate"
                        style={{
                          backgroundColor: schedule ? getShiftColor(schedule.shift_type) : 'transparent',
                          color: schedule && schedule.shift_type !== 'XIU' ? 'white' : 'transparent'
                        }}
                      >
                        {schedule ? getShiftName(schedule.shift_type) : ''}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'stats' && stats && (
          <div className="px-4 py-4 space-y-4">
            <div className="bg-white rounded-2xl p-4">
              <h3 className="font-semibold text-gray-800 mb-4">{t.schedule.attendanceStats}</h3>
              <div className="text-center mb-6">
                <div className="relative w-32 h-32 mx-auto">
                  <svg className="w-full h-full" viewBox="0 0 36 36">
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="#e5e7eb"
                      strokeWidth="3"
                    />
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831"
                      fill="none"
                      stroke="#22c55e"
                      strokeWidth="3"
                      strokeDasharray={`${stats.attendanceRate}, 100`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <span className="text-2xl font-bold text-success">{Math.round(stats.attendanceRate)}%</span>
                      <p className="text-xs text-gray-500">{t.schedule.attendanceRate}</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-blue-50 rounded-xl p-4">
                  <p className="text-2xl font-bold text-blue-600">{stats.workDays}</p>
                  <p className="text-xs text-blue-600">{t.schedule.workDays}</p>
                </div>
                <div className="bg-purple-50 rounded-xl p-4">
                  <p className="text-2xl font-bold text-purple-600">{stats.restDays}</p>
                  <p className="text-xs text-purple-600">{t.schedule.restDays}</p>
                </div>
                <div className="bg-green-50 rounded-xl p-4">
                  <p className="text-2xl font-bold text-green-600">{stats.totalDays}</p>
                  <p className="text-xs text-green-600">{t.schedule.totalDays}</p>
                </div>
                <div className="bg-orange-50 rounded-xl p-4">
                  <p className="text-2xl font-bold text-orange-600">{stats.shiftCounts.ZC + stats.shiftCounts.BC + stats.shiftCounts.WC}</p>
                  <p className="text-xs text-orange-600">{t.schedule.shiftCount}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-2xl p-4">
              <h3 className="font-semibold text-gray-800 mb-3">{t.schedule.shiftDistribution}</h3>
              <div className="space-y-3">
                {allShiftNames.map((shiftName, index) => {
                  const codes = ['ZC', 'BC', 'WC', 'XIU'];
                  const code = codes[index];
                  const count = stats.shiftCounts[code as keyof typeof stats.shiftCounts] || 0;
                  const maxCount = Math.max(stats.shiftCounts.ZC, stats.shiftCounts.BC, stats.shiftCounts.WC, stats.shiftCounts.XIU, 1);
                  const percent = Math.round((count / maxCount) * 100);
                  return (
                    <div key={code} className="flex items-center">
                      <div className="w-16 text-sm text-gray-600">{shiftName}</div>
                      <div className="flex-1 mx-3">
                        <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${percent}%`,
                              backgroundColor: SHIFT_INFO[code]?.color || '#e5e7eb'
                            }}
                          ></div>
                        </div>
                      </div>
                      <div className="w-8 text-right text-sm font-medium text-gray-700">{count}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4">
              <h3 className="font-semibold text-gray-800 mb-3">{t.schedule.recentSchedules}</h3>
              <div className="space-y-2">
                {userSchedules.slice(0, 10).map((schedule) => {
                  const shift = SHIFT_INFO[schedule.shift_type];
                  return (
                    <div key={schedule.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                      <div className="flex items-center">
                        <div className="w-3 h-3 rounded-full mr-3" style={{ backgroundColor: shift?.color || '#e5e7eb' }}></div>
                        <span className="text-sm text-gray-700">{schedule.date}</span>
                      </div>
                      <span className="text-sm text-gray-500">{shift?.name || schedule.shift_type}</span>
                    </div>
                  );
                })}
                {userSchedules.length === 0 && (
                  <p className="text-center text-gray-400 text-sm py-4">{t.approval.noRecords}</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
