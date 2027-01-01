import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { LoadingState } from './UI';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="container-page py-20">
        <LoadingState label="Checking your session..." />
      </div>
    );
  }

  if (!user) {
    const loginPath = allowedRoles.includes('admin')
      ? '/admin/login'
      : allowedRoles.includes('technician')
      ? '/technician/login'
      : '/customer/login';
    return <Navigate to={loginPath} state={{ from: location.pathname + location.search }} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    const redirectPath =
      user.role === 'admin'
        ? '/admin/dashboard'
        : user.role === 'technician'
        ? '/technician/dashboard'
        : '/customer/dashboard';
    return <Navigate to={redirectPath} replace />;
  }

  return <>{children}</>;
}
