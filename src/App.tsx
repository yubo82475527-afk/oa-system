import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { LocaleProvider } from '@/i18n/LocaleContext';
import TabBar from '@/components/TabBar';
import HomePage from '@/pages/HomePage';
import ApprovalPage from '@/pages/ApprovalPage';
import SchedulePage from '@/pages/SchedulePage';
import CheckinPage from '@/pages/CheckinPage';
import ProfilePage from '@/pages/ProfilePage';
import AdminSchedulePage from '@/pages/AdminSchedulePage';
import LoginPage from '@/pages/LoginPage';
import { useUserStore } from '@/stores/userStore';

function AppInitializer({ children }: { children: React.ReactNode }) {
  const fetchUser = useUserStore((s) => s.fetchUser);
  const loading = useUserStore((s) => s.loading);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  return <>{children}</>;
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const user = useUserStore((s) => s.user);
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

function MainLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
        <Route path="/approval/*" element={<ProtectedRoute><ApprovalPage /></ProtectedRoute>} />
        <Route path="/schedule/*" element={<ProtectedRoute><SchedulePage /></ProtectedRoute>} />
        <Route path="/checkin" element={<ProtectedRoute><CheckinPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/admin/schedule" element={<ProtectedRoute><AdminSchedulePage /></ProtectedRoute>} />
      </Routes>
      <TabBar />
    </div>
  );
}

export default function App() {
  return (
    <LocaleProvider defaultLocale="zh">
      <AppInitializer>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/*" element={<MainLayout />} />
        </Routes>
      </AppInitializer>
    </LocaleProvider>
  );
}
