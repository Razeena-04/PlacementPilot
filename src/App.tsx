import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Layout from './components/layout/Layout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/student/Dashboard';
import Jobs from './pages/student/Jobs';
import Applications from './pages/student/Applications';
import Profile from './pages/student/Profile';
import AdminDashboard from './pages/admin/Dashboard';
import AdminJobs from './pages/admin/AdminJobs';
import AdminApplications from './pages/admin/AdminApplications';
import AdminStudents from './pages/admin/AdminStudents';
import type { ReactNode } from 'react';

function FullScreenLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 size={36} className="animate-spin text-peacock-300" />
    </div>
  );
}

/** Redirects signed-in users away from public auth pages. */
function PublicOnly({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth();
  const location = useLocation();
  if (loading) return <FullScreenLoading />;
  if (session) return <Navigate to={location.state?.from ?? '/dashboard'} replace />;
  return children;
}

/** Blocks unauthenticated users from app routes. */
function Protected({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth();
  if (loading) return <FullScreenLoading />;
  if (!session) return <Navigate to="/login" replace />;
  return children;
}

/** Blocks non-admin users from the admin console. */
function AdminOnly({ children }: { children: ReactNode }) {
  const { session, loading, profile } = useAuth();
  if (loading) return <FullScreenLoading />;
  if (!session) return <Navigate to="/login" replace />;
  if (!profile) return <FullScreenLoading />;
  if (profile.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<PublicOnly><Landing /></PublicOnly>} />
      <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
      <Route path="/register" element={<PublicOnly><Register /></PublicOnly>} />

      <Route
        element={
          <Protected>
            <Layout />
          </Protected>
        }
      >
        <Route path="/dashboard" element={<StudentDashboard />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/applications" element={<Applications />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      <Route
        path="/admin"
        element={
          <AdminOnly>
            <Layout />
          </AdminOnly>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="jobs" element={<AdminJobs />} />
        <Route path="applications" element={<AdminApplications />} />
        <Route path="students" element={<AdminStudents />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
