import type { ReactNode } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

type ProtectedRouteProps = {
  allowedRoles?: string[];
  children?: ReactNode;
};

const ProtectedRoute = ({ allowedRoles, children }: ProtectedRouteProps) => {
  const { token, loading, user } = useAuth();
  const role = (user?.role || '').toLowerCase();

  if (loading) return <div className="p-6 text-slate-500">Loading...</div>;
  if (!token) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(role)) return <Navigate to="/dashboard" replace />;
  return children ? <>{children}</> : <Outlet />;
};

export default ProtectedRoute;
