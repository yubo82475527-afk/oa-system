import { ArrowLeft, Bell } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

interface HeaderProps {
  title: string;
  showBack?: boolean;
  showBell?: boolean;
}

export default function Header({ title, showBack = true, showBell = false }: HeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const isRoot = location.pathname === '/';

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 bg-white border-b border-gray-200 px-4 py-3 z-50">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          {showBack && !isRoot && (
            <button
              onClick={handleBack}
              className="mr-3 p-1 -ml-1 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ArrowLeft size={24} className="text-gray-700" />
            </button>
          )}
          <h1 className="text-lg font-semibold text-gray-800">{title}</h1>
        </div>
        {showBell && (
          <button className="p-1 hover:bg-gray-100 rounded-full transition-colors relative">
            <Bell size={24} className="text-gray-700" />
            <span className="absolute top-0 right-0 w-2 h-2 bg-danger rounded-full"></span>
          </button>
        )}
      </div>
    </header>
  );
}
