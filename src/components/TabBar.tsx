import { Home, FileText, Calendar, Clock, User } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLocale } from '@/i18n/LocaleContext';

const tabs = [
  { path: '/', icon: Home, key: 'home' },
  { path: '/approval', icon: FileText, key: 'approval' },
  { path: '/schedule', icon: Calendar, key: 'schedule' },
  { path: '/checkin', icon: Clock, key: 'checkin' },
  { path: '/profile', icon: User, key: 'profile' },
];

export default function TabBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useLocale();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 py-2 z-50">
      <div className="flex justify-around">
        {tabs.map(({ path, icon: Icon, key }) => {
          const isActive = location.pathname === path || location.pathname.startsWith(path + '/');
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={`flex flex-col items-center py-1 px-3 rounded-lg transition-all ${
                isActive
                  ? 'text-primary-600'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-xs mt-1 font-medium">{t.tabs[key]}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
