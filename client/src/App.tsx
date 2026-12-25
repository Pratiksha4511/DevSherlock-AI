import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from './auth/AuthContext';
import AuthPage from './components/AuthPage';
import BugForm from './components/BugForm';
import BugDetails from './components/BugDetails';
import DashboardPage from './components/Dashboard';

function SessionLoading() {
  return (
    <main className="min-h-screen flex items-center justify-center">
      <p role="status" className="text-gray-400">Checking your session...</p>
    </main>
  );
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading, sessionError, refreshSession } = useAuth();
  const location = useLocation();

  if (loading) return <SessionLoading />;
  if (sessionError) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p role="alert" className="text-red-400">{sessionError}</p>
        <button
          type="button"
          onClick={refreshSession}
          className="rounded-lg bg-accent px-4 py-2 text-white"
        >
          Retry
        </button>
      </main>
    );
  }
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return children;
}

function GuestRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <SessionLoading />;
  return user ? <Navigate to="/" replace /> : children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<GuestRoute><AuthPage mode="login" /></GuestRoute>} />
      <Route path="/register" element={<GuestRoute><AuthPage mode="register" /></GuestRoute>} />
      <Route path="/" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      <Route path="/form" element={<ProtectedRoute><BugForm /></ProtectedRoute>} />
      <Route path="/bugs/:id" element={<ProtectedRoute><BugDetails /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
