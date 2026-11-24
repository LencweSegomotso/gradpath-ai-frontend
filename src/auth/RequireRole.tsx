import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { homePathForRole } from '@/auth/roles';
import type { Role } from '@/auth/types';

export function RequireRole({ role }: { role: Role }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={homePathForRole(user.role)} replace />;
  return <Outlet />;
}
