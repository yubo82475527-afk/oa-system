import { ChevronRight, Settings, Bell, Shield, LogOut, Calendar, Clock, Flame, Phone, Globe } from 'lucide-react';
import Header from '@/components/Header';
import Avatar from '@/components/Avatar';
import { useUserStore } from '@/stores/userStore';
import { useLocale, Locale } from '@/i18n/LocaleContext';

export default function ProfilePage() {
  const { user, logout } = useUserStore();
  const { t, locale, setLocale, supportedLocales } = useLocale();

  const handleLocaleChange = (newLocale: Locale) => {
    setLocale(newLocale);
  };

  const menuItems = [
    { icon: Calendar, labelKey: 'leaveRecords', path: '/profile/leave', badge: '2' },
    { icon: Clock, labelKey: 'punchRecords', path: '/profile/punch', badge: '' },
    { icon: Flame, labelKey: 'overtimeRecords', path: '/profile/overtime', badge: '1' },
  ];

  const settingItems = [
    { icon: Settings, labelKey: 'checkinSettings' },
    { icon: Bell, labelKey: 'notifications' },
    { icon: Shield, labelKey: 'privacy' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header title={t.profile.title} showBack={false} />
      
      <div className="pt-16">
        <div className="bg-gradient-to-br from-primary-600 to-primary-700 px-4 pt-8 pb-6">
          <div className="flex items-center">
            <Avatar name={user?.name || ''} size="lg" />
            <div className="ml-4 text-white">
              <h2 className="text-xl font-bold">{user?.name}</h2>
              <p className="text-sm text-primary-200">{user?.employee_id} · {user?.department}</p>
              <p className="text-sm text-primary-200">{user?.position}</p>
            </div>
          </div>
          
          <button className="flex items-center text-white/80 text-sm mt-4 py-2">
            <Phone size={16} className="mr-2" />
            <span>{user?.phone}</span>
          </button>
        </div>

        <div className="px-4 -mt-4">
          <div className="bg-white rounded-2xl shadow-sm p-4 mb-4">
            <h3 className="font-semibold text-gray-800 mb-3">{t.profile.myApplications}</h3>
            <div className="space-y-3">
              {menuItems.map(({ icon: Icon, labelKey, badge }) => (
                <button
                  key={labelKey}
                  onClick={() => {}}
                  className="w-full flex items-center justify-between py-2 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                      <Icon size={18} className="text-primary-600" />
                    </div>
                    <span className="text-gray-700">{t.profile[labelKey]}</span>
                  </div>
                  <div className="flex items-center">
                    {badge && (
                      <span className="w-5 h-5 bg-danger text-white text-xs rounded-full flex items-center justify-center mr-2">
                        {badge}
                      </span>
                    )}
                    <ChevronRight size={18} className="text-gray-400" />
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-4 mb-4">
            <h3 className="font-semibold text-gray-800 mb-3">{t.profile.settings}</h3>
            <div className="space-y-3">
              {settingItems.map(({ icon: Icon, labelKey }) => (
                <button
                  key={labelKey}
                  onClick={() => {}}
                  className="w-full flex items-center justify-between py-2 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center mr-3">
                      <Icon size={18} className="text-gray-600" />
                    </div>
                    <span className="text-gray-700">{t.profile[labelKey]}</span>
                  </div>
                  <ChevronRight size={18} className="text-gray-400" />
                </button>
              ))}
              <button
                onClick={() => {}}
                className="w-full flex items-center justify-between py-2 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                    <Globe size={18} className="text-blue-600" />
                  </div>
                  <span className="text-gray-700">{locale === 'zh' ? 'Language' : '语言'}</span>
                </div>
                <div className="flex items-center">
                  <div className="flex gap-1">
                    {supportedLocales.map((loc) => (
                      <button
                        key={loc.code}
                        onClick={(e) => { e.stopPropagation(); handleLocaleChange(loc.code); }}
                        className={`px-3 py-1 text-xs rounded-full transition-colors ${
                          locale === loc.code
                            ? 'bg-primary-600 text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {loc.code.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-4 mb-4">
            <h3 className="font-semibold text-gray-800 mb-3">{t.profile.about}</h3>
            <div className="space-y-3">
              <button
                onClick={() => {}}
                className="w-full flex items-center justify-between py-2 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <span className="text-gray-700">{t.profile.version}</span>
                <span className="text-gray-400 text-sm">v1.0.0</span>
              </button>
              <button
                onClick={() => {}}
                className="w-full flex items-center justify-between py-2 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <span className="text-gray-700">{t.profile.privacyPolicy}</span>
                <ChevronRight size={18} className="text-gray-400" />
              </button>
            </div>
          </div>

          <button
            onClick={logout}
            className="w-full bg-white rounded-2xl shadow-sm p-4 flex items-center justify-center text-danger"
          >
            <LogOut size={18} className="mr-2" />
            <span>{t.profile.logout}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
