import { useAuth } from '../contexts/auth';

/**
 * Hook untuk mengelola peran pengguna
 */
export function useRole() {
  const { authState } = useAuth();
  const user = authState.user;
  console.log('useRole', user);

  /**
   * Mengecek apakah pengguna adalah admin
   */
  const isAdmin = () => {
    return user?.role === 'ADMIN';
  };

  /**
   * Mengecek apakah pengguna adalah operator
   */
  const isOperator = () => {
    return user?.role === 'OPERATOR';
  };

  /**
   * Mengecek apakah pengguna memiliki akses admin atau operator
   */
  const hasAccess = () => {
    return isAdmin() || isOperator();
  };

  /**
   * Mendapatkan label peran dalam bahasa Indonesia
   */
  const getRoleLabel = () => {
    switch (user?.role) {
      case 'ADMIN':
        return 'Administrator';
      case 'OPERATOR':
        return 'Operator';
      default:
        return 'Pengguna';
    }
  };

  return {
    user,
    isAdmin,
    isOperator,
    hasAccess,
    getRoleLabel,
    role: user?.role
  };
}