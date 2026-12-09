import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Spinner } from '../components/ui.jsx';

/**
 * ป้องกันเส้นทางที่ต้อง login และ (ถ้าระบุ role) ต้องมี role ตรงกันด้วย
 * role: 'admin' | 'vendor' | undefined (แค่ต้อง login ก็พอ)
 */
export default function RequireRole({ role, children }) {
  const { user, checking } = useAuth();
  const location = useLocation();

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <Spinner />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (role && user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/vendor'} replace />;
  }

  return children;
}
