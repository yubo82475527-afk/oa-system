import { useState, useEffect } from 'react';
import { MapPin, Camera, ChevronRight, CheckCircle, Clock } from 'lucide-react';
import Header from '@/components/Header';
import { checkinsApi } from '@/api/checkins';
import { schedulesApi } from '@/api/schedules';
import type { Checkin, Schedule } from '@/types';
import { SHIFT_INFO } from '@/types';
import { useLocale } from '@/i18n/LocaleContext';

export default function CheckinPage() {
  const [workChecked, setWorkChecked] = useState(false);
  const [offChecked, setOffChecked] = useState(false);
  const [todayCheckins, setTodayCheckins] = useState<Checkin[]>([]);
  const [todaySchedule, setTodaySchedule] = useState<Schedule | null>(null);
  const [loading, setLoading] = useState(true);
  const { t } = useLocale();

  useEffect(() => {
    loadTodayData();
  }, []);

  const loadTodayData = async () => {
    try {
      const today = new Date();
      const [checkins, schedules] = await Promise.all([
        checkinsApi.getTodayCheckins(),
        schedulesApi.getMySchedule(today.getFullYear(), today.getMonth() + 1),
      ]);
      setTodayCheckins(checkins);
      const todayStr = today.toISOString().split('T')[0];
      const schedule = schedules.find(s => s.date === todayStr);
      setTodaySchedule(schedule || null);
      if (checkins.find(c => c.type === 'work')) setWorkChecked(true);
      if (checkins.find(c => c.type === 'off')) setOffChecked(true);
    } catch (err) {
      console.error('Failed to load today data:', err);
    } finally {
      setLoading(false);
    }
  };

  const shiftInfo = todaySchedule ? SHIFT_INFO[todaySchedule.shift_type] : null;

  const workCheckin = todayCheckins.find(c => c.type === 'work');
  const offCheckin = todayCheckins.find(c => c.type === 'off');

  const handleWorkCheckin = async () => {
    if (workChecked) return;
    try {
      const checkin = await checkinsApi.createCheckin({ type: 'work', location: 'XX Building' });
      setTodayCheckins(prev => [...prev, checkin]);
      setWorkChecked(true);
    } catch (err) {
      console.error('Work checkin failed:', err);
    }
  };

  const handleOffCheckin = async () => {
    if (offChecked || !workChecked) return;
    try {
      const checkin = await checkinsApi.createCheckin({ type: 'off', location: 'XX Building' });
      setTodayCheckins(prev => [...prev, checkin]);
      setOffChecked(true);
    } catch (err) {
      console.error('Off checkin failed:', err);
    }
  };

  const formatTime = (datetime: string) => {
    return datetime.split(' ')[1]?.substring(0, 5) || '';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <Header title={t.checkin.title} />
        <div className="pt-16 flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header title={t.checkin.title} />
      
      <div className="pt-16 px-4">
        <div className="bg-gradient-to-br from-primary-600 to-primary-700 rounded-2xl p-4 text-white mb-4">
          <div className="flex items-center text-sm text-primary-100 mb-3">
            <MapPin size={16} className="mr-1" />
            <span>XX Building · Chaoyang District</span>
          </div>
          
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-primary-200">{t.checkin.currentShift}</p>
              <p className="text-xl font-bold">
                {shiftInfo ? `${shiftInfo.name} ${shiftInfo.start_time} - ${shiftInfo.end_time}` : t.schedule.rest}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
              <Clock size={24} />
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <CheckCircle size={18} className="text-success mr-2" />
                <span className="text-sm">{t.checkin.workCheckedIn}</span>
              </div>
              <span className="text-sm font-medium">{workCheckin ? formatTime(workCheckin.checkin_time) : '--:--'}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                {offChecked ? (
                  <CheckCircle size={18} className="text-success mr-2" />
                ) : (
                  <Clock size={18} className="text-gray-300 mr-2" />
                )}
                <span className="text-sm">{offChecked ? t.checkin.offCheckedIn : t.checkin.offNotChecked}</span>
              </div>
              <span className="text-sm font-medium">{offCheckin ? formatTime(offCheckin.checkin_time) : '--:--'}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 mb-4">
          <h3 className="font-semibold text-gray-800 mb-4">{t.checkin.checkinActions}</h3>
          
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleWorkCheckin}
              disabled={workChecked}
              className={`flex flex-col items-center p-4 rounded-xl transition-all ${
                workChecked
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-primary-600 text-white active:scale-95'
              }`}
            >
              <Clock size={28} className="mb-2" />
              <span className="font-medium">{t.checkin.workCheckin}</span>
              <span className={`text-xs mt-1 ${workChecked ? '' : 'text-primary-100'}`}>
                {workChecked ? t.checkin.workCheckedIn : t.common.ok}
              </span>
            </button>
            
            <button
              onClick={handleOffCheckin}
              disabled={offChecked || !workChecked}
              className={`flex flex-col items-center p-4 rounded-xl transition-all ${
                offChecked || !workChecked
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-success text-white active:scale-95'
              }`}
            >
              <CheckCircle size={28} className="mb-2" />
              <span className="font-medium">{t.checkin.offCheckin}</span>
              <span className={`text-xs mt-1 ${offChecked || !workChecked ? '' : 'text-green-100'}`}>
                {offChecked ? t.checkin.offCheckedIn : !workChecked ? 'Please check in first' : t.common.ok}
              </span>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 mb-4">
          <h3 className="font-semibold text-gray-800 mb-4">{t.checkin.photoCheckin}</h3>
          <button className="w-full aspect-video bg-gray-100 rounded-xl flex flex-col items-center justify-center text-gray-400">
            <Camera size={32} className="mb-2" />
            <span className="text-sm">{t.common.ok}</span>
          </button>
        </div>

        <div className="bg-white rounded-2xl p-4 mb-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">{t.checkin.todayRecords}</h3>
            <button onClick={() => {}} className="text-primary-600 text-xs flex items-center">
              {t.checkin.viewHistory} <ChevronRight size={14} />
            </button>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-success/10 rounded-full flex items-center justify-center mr-3">
                  <Clock size={18} className="text-success" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-800">{t.checkin.workCheckin}</p>
                  <p className="text-xs text-gray-500">{t.checkin.location}: XX Building</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium">{workCheckin ? formatTime(workCheckin.checkin_time) : '--:--'}</p>
                {workCheckin?.status === 'late' && (
                  <p className="text-xs text-danger">{t.checkin.late}</p>
                )}
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                  <CheckCircle size={18} className="text-primary-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-800">{t.checkin.offCheckin}</p>
                  <p className="text-xs text-gray-500">{t.checkin.location}: XX Building</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium">{offCheckin ? formatTime(offCheckin.checkin_time) : '--:--'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
