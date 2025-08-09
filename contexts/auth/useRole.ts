import { useAuth } from './AuthContext';

/**
 * Hook untuk mengecek apakah user memiliki role tertentu
 */
export const useRole = (requiredRole?: 'ADMIN' | 'OPERATOR') => {
  const { authState } = useAuth();
  
  /**
   * Mengecek apakah user memiliki role tertentu
   */
  const hasRole = (role: 'ADMIN' | 'OPERATOR'): boolean => {
    if (!authState.user) return false;
    if (role === 'ADMIN') return authState.user.role === 'ADMIN';
    return authState.user.role === 'ADMIN' || authState.user.role === 'OPERATOR';
  };

  /**
   * Mengecek apakah user adalah admin
   */
  const isAdmin = (): boolean => {
    return authState.user?.role === 'ADMIN' || false;
  };

  /**
   * Mengecek apakah user adalah operator
   */
  const isOperator = (): boolean => {
    return authState.user?.role === 'OPERATOR' || false;
  };

  /**
   * Mengecek apakah user dapat mengakses resource
   */
  const canAccess = (): boolean => {
    return requiredRole ? hasRole(requiredRole) : true;
  };

  return {
    isAdmin: isAdmin(),
    isOperator: isOperator(),
    hasRole,
    canAccess: canAccess()
  };
};