import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Download, Upload, Image, CheckCircle, AlertCircle } from 'lucide-react';
import Header from '@/components/Header';
import Avatar from '@/components/Avatar';
import { usersApi } from '@/api/users';
import { schedulesApi } from '@/api/schedules';
import type { User, Schedule } from '@/types';
import { SHIFT_INFO } from '@/types';
import { useLocale } from '@/i18n/LocaleContext';

interface ScheduleWithUser extends Schedule {
  user?: {
    id: string;
    name: string;
    employee_id: string;
    department: string;
  };
}

export default function AdminSchedulePage() {
  const [activeTab, setActiveTab] = useState<'list' | 'import'>('list');
  const [importStep, setImportStep] = useState(1);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [importProgress, setImportProgress] = useState(0);
  const [importResult, setImportResult] = useState<{ success: number; failed: number } | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [schedules, setSchedules] = useState<ScheduleWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDept, setSelectedDept] = useState('all');
  const { t, locale } = useLocale();

  useEffect(() => {
    loadData();
  }, [selectedDept]);

  const loadData = async () => {
    try {
      setLoading(true);
      const today = new Date();
      const [usersData, schedulesData] = await Promise.all([
        usersApi.getUsers(selectedDept),
        schedulesApi.getAllSchedules(today.getFullYear(), today.getMonth() + 1, selectedDept),
      ]);
      setUsers(usersData);
      setSchedules(schedulesData as ScheduleWithUser[]);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const departments = [...new Set(users.map(u => u.department))];
  const shiftTypes = Object.values(SHIFT_INFO).map((s) => s.name);

  const morning = locale === 'zh' ? '早班' : 'Morning';
  const afternoon = locale === 'zh' ? '中班' : 'Afternoon';
  const night = locale === 'zh' ? '晚班' : 'Night';
  const rest = locale === 'zh' ? '休息' : 'Rest';

  const previewData = [
    { employee_id: 'E001', name: locale === 'zh' ? '张三' : 'Zhang San', department: locale === 'zh' ? '客服部' : 'Customer Service', '2024/1/1': morning, '2024/1/2': afternoon, '2024/1/3': rest },
    { employee_id: 'E002', name: locale === 'zh' ? '李四' : 'Li Si', department: locale === 'zh' ? '客服部' : 'Customer Service', '2024/1/1': rest, '2024/1/2': morning, '2024/1/3': afternoon },
    { employee_id: 'E003', name: locale === 'zh' ? '王五' : 'Wang Wu', department: locale === 'zh' ? '技术部' : 'Tech', '2024/1/1': morning, '2024/1/2': morning, '2024/1/3': night },
    { employee_id: 'E004', name: locale === 'zh' ? '赵六' : 'Zhao Liu', department: locale === 'zh' ? '技术部' : 'Tech', '2024/1/1': afternoon, '2024/1/2': night, '2024/1/3': rest },
    { employee_id: 'E005', name: locale === 'zh' ? '钱七' : 'Qian Qi', department: locale === 'zh' ? '市场部' : 'Marketing', '2024/1/1': morning, '2024/1/2': rest, '2024/1/3': morning },
  ];

  const handleFileUpload = () => {
    setUploadedFile(locale === 'zh' ? '排班表_202401.xlsx' : 'schedule_202401.xlsx');
    setImportStep(2);
  };

  const handlePreview = () => {
    setImportStep(3);
  };

  const handleImport = async () => {
    setImportProgress(0);
    const shiftMap: Record<string, string> = {
      [morning]: 'ZC',
      [afternoon]: 'BC',
      [night]: 'WC',
      [rest]: 'XIU',
    };

    const importSchedules = users.map(user => ({
      user_id: user.id,
      date: new Date().toISOString().split('T')[0],
      shift_type: (shiftMap[morning] || 'ZC') as string,
      start_time: '08:00',
      end_time: '17:00',
    }));

    try {
      let progress = 0;
      const interval = setInterval(() => {
        progress += 10;
        setImportProgress(Math.min(progress, 90));
        if (progress >= 90) clearInterval(interval);
      }, 200);

      const result = await schedulesApi.importSchedules(importSchedules);
      clearInterval(interval);
      setImportProgress(100);
      setImportResult(result);
      setImportStep(4);
    } catch (err) {
      console.error('Import failed:', err);
      setImportResult({ success: 0, failed: importSchedules.length });
      setImportStep(4);
    }
  };

  const getWeekSchedulePreview = (userId: string) => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1));
    
    const weekSchedules: string[] = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      const schedule = schedules.find(s => s.user_id === userId && s.date === dateStr);
      const shiftName = schedule ? SHIFT_INFO[schedule.shift_type]?.name : '-';
      weekSchedules.push(shiftName);
    }
    return weekSchedules;
  };

  const getShiftColor = (shift: string) => {
    if (shift === '早班' || shift === 'Morning') return '#22c55e';
    if (shift === '中班' || shift === 'Afternoon') return '#f97316';
    if (shift === '晚班' || shift === 'Night') return '#6366f1';
    if (shift === '休息' || shift === 'Rest') return '#9ca3af';
    return '#e5e7eb';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <Header title={t.admin.scheduleManagement} />
        <div className="pt-16 flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header title={t.admin.scheduleManagement} />
      
      <div className="pt-16">
        <div className="flex bg-white border-b border-gray-200">
          <button
            onClick={() => setActiveTab('list')}
            className={`flex-1 py-3 text-center text-sm font-medium transition-colors ${
              activeTab === 'list' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500'
            }`}
          >
            {t.admin.scheduleList}
          </button>
          <button
            onClick={() => { setActiveTab('import'); setImportStep(1); setUploadedFile(null); setImportResult(null); }}
            className={`flex-1 py-3 text-center text-sm font-medium transition-colors ${
              activeTab === 'import' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500'
            }`}
          >
            {t.admin.importSchedule}
          </button>
        </div>

        {activeTab === 'list' && (
          <div className="bg-white">
            <div className="px-4 py-3 border-b border-gray-100">
              <div className="flex flex-wrap gap-2">
                <select
                  className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white"
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                >
                  <option value="all">{t.admin.department}</option>
                  {departments.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <input
                  type="date"
                  className="px-3 py-2 text-sm border border-gray-200 rounded-lg"
                />
                <select className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white">
                  <option>{t.admin.shiftType}</option>
                  {shiftTypes.map(s => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="px-4 py-3 flex justify-end">
              <button className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg text-sm">
                <Plus size={18} className="mr-2" />
                {t.admin.createSchedule}
              </button>
            </div>
            
            <div className="px-4 space-y-3 pb-4">
              {users.map((user) => {
                const weekSchedule = getWeekSchedulePreview(user.id);
                return (
                  <div key={user.id} className="bg-gray-50 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center">
                        <Avatar name={user.name} size="sm" className="mr-3" />
                        <div>
                          <p className="font-medium text-gray-800">{user.name}</p>
                          <p className="text-xs text-gray-500">{user.employee_id} · {user.department}</p>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <button className="p-2 hover:bg-gray-200 rounded-lg mr-1">
                          <Edit2 size={18} className="text-primary-600" />
                        </button>
                        <button className="p-2 hover:bg-gray-200 rounded-lg">
                          <Trash2 size={18} className="text-danger" />
                        </button>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-7 gap-1">
                      {weekSchedule.map((shift, index) => (
                        <div
                          key={index}
                          className="text-center text-xs py-1.5 rounded-lg"
                          style={{
                            backgroundColor: getShiftColor(shift),
                            color: shift === '-' ? '#6b7280' : 'white'
                          }}
                        >
                          {shift}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
              {users.length === 0 && (
                <div className="text-center py-8 text-gray-400">{t.approval.noRecords}</div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'import' && (
          <div className="px-4 py-4 space-y-4">
            {importStep === 1 && (
              <div className="bg-white rounded-2xl p-6">
                <h3 className="font-semibold text-gray-800 mb-4">{t.admin.importGuide}</h3>
                <div className="bg-blue-50 rounded-xl p-4 mb-4">
                  <p className="text-sm text-blue-700">{t.admin.excelFormat}</p>
                  <button className="flex items-center text-blue-600 text-sm mt-2">
                    <Download size={16} className="mr-1" />
                    {t.admin.downloadTemplate}
                  </button>
                </div>
                
                <h3 className="font-semibold text-gray-800 mb-4">{t.admin.selectFile}</h3>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={handleFileUpload}
                    className="flex flex-col items-center p-6 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
                  >
                    <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mb-3">
                      <Upload size={24} className="text-primary-600" />
                    </div>
                    <span className="text-sm font-medium text-gray-700">{t.admin.fromGallery}</span>
                  </button>
                  <button
                    onClick={handleFileUpload}
                    className="flex flex-col items-center p-6 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
                  >
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-3">
                      <Image size={24} className="text-green-600" />
                    </div>
                    <span className="text-sm font-medium text-gray-700">{t.admin.takePhoto}</span>
                  </button>
                </div>
              </div>
            )}

            {importStep === 2 && uploadedFile && (
              <div className="bg-white rounded-2xl p-6">
                <h3 className="font-semibold text-gray-800 mb-4">{t.admin.filePreview}</h3>
                
                <div className="bg-gray-50 rounded-xl p-4 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">{uploadedFile}</span>
                    <button
                      onClick={() => { setUploadedFile(null); setImportStep(1); }}
                      className="text-sm text-primary-600"
                    >
                      {t.admin.reselect}
                    </button>
                  </div>
                </div>
                
                <div className="overflow-x-auto mb-4">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-gray-100">
                        {Object.keys(previewData[0]).map((key) => (
                          <th key={key} className="px-3 py-2 text-left font-medium text-gray-600">{key}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {previewData.map((row, index) => (
                        <tr key={index} className="border-b border-gray-100">
                          {Object.values(row).map((value, idx) => (
                            <td key={idx} className="px-3 py-2 text-gray-700">{value}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <CheckCircle size={16} className="text-success mr-1" />
                    <span className="text-sm text-gray-600">{t.admin.validRows}：5</span>
                  </div>
                  <div className="flex items-center">
                    <AlertCircle size={16} className="text-danger mr-1" />
                    <span className="text-sm text-gray-600">{t.admin.errorRows}：0</span>
                  </div>
                </div>
                
                <button
                  onClick={handlePreview}
                  className="w-full py-3 bg-primary-600 text-white rounded-xl text-sm font-medium"
                >
                  {t.admin.confirmImport}
                </button>
              </div>
            )}

            {importStep === 3 && (
              <div className="bg-white rounded-2xl p-6">
                <h3 className="font-semibold text-gray-800 mb-4">{t.admin.importConfig}</h3>
                
                <div className="mb-4">
                  <label className="block text-sm text-gray-700 mb-2">{t.admin.targetMonth}</label>
                  <input
                    type="month"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl"
                  />
                </div>
                
                <div className="mb-6">
                  <label className="block text-sm text-gray-700 mb-2">{t.admin.duplicateHandling}</label>
                  <div className="flex gap-3">
                    <button className="flex-1 py-3 bg-primary-600 text-white rounded-xl text-sm">
                      {t.admin.overwrite}
                    </button>
                    <button className="flex-1 py-3 border border-gray-200 text-gray-700 rounded-xl text-sm">
                      {t.admin.skip}
                    </button>
                  </div>
                </div>
                
                <button
                  onClick={handleImport}
                  className="w-full py-3 bg-primary-600 text-white rounded-xl text-sm font-medium"
                >
                  {t.admin.startImport}
                </button>
              </div>
            )}

            {importStep === 4 && (
              <div className="bg-white rounded-2xl p-6">
                <h3 className="font-semibold text-gray-800 mb-4">{t.admin.importProgress}</h3>
                
                <div className="mb-4">
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary-600 transition-all duration-200"
                      style={{ width: `${importProgress}%` }}
                    ></div>
                  </div>
                  <p className="text-center text-sm text-gray-500 mt-2">{importProgress}%</p>
                </div>
                
                {importResult && (
                  <div className="bg-gray-50 rounded-xl p-4">
                    <div className="flex items-center justify-center mb-2">
                      <CheckCircle size={32} className="text-success" />
                    </div>
                    <p className="text-center text-sm text-gray-700 mb-2">{t.admin.importComplete}</p>
                    <div className="flex justify-center gap-6">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-success">{importResult.success}</p>
                        <p className="text-xs text-gray-500">{t.admin.successCount}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-danger">{importResult.failed}</p>
                        <p className="text-xs text-gray-500">{t.admin.failedCount}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
