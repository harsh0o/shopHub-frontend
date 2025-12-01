import { useAppSelector } from '@/store';
import { UserRole } from '@/types';

export function useAuth() {
  const { user, isAuthenticated, loading } = useAppSelector((state) => state.auth);

  const hasRole = (roles: UserRole | UserRole[]): boolean => {
    if (!user) return false;
    const rolesArray = Array.isArray(roles) ? roles : [roles];
    return rolesArray.includes(user.role);
  };

  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';
  const isSuperAdmin = user?.role === 'super_admin';
  const isCustomer = user?.role === 'customer';

  return {
    user,
    isAuthenticated,
    loading,
    hasRole,
    isAdmin,
    isSuperAdmin,
    isCustomer,
  };
}
