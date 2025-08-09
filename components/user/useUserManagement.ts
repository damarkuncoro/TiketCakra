import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';

interface User {
  id: string;
  username: string;
  email: string;
  role: 'ADMIN' | 'OPERATOR';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Custom hook untuk mengelola operasi user management
 * Menyediakan state dan fungsi untuk load, create, update, delete users
 */
export const useUserManagement = () => {
  const { authState } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Memuat daftar pengguna dari API (memoized)
   */
  const loadUsers = useCallback(async () => {
    // Validasi token sebelum mengirim request
    if (!authState.token) {
      setError('Token autentikasi tidak ditemukan. Silakan login ulang.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:3001/api/auth/users', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${authState.token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        
        // Handle specific error cases
        if (response.status === 401) {
          setError('Sesi Anda telah berakhir. Silakan login ulang.');
        } else if (response.status === 403) {
          setError('Anda tidak memiliki izin untuk mengakses data pengguna.');
        } else {
          setError(errorData.error || `Gagal memuat data pengguna (${response.status})`);
        }
        return;
      }

      const data = await response.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat memuat data');
    } finally {
      setLoading(false);
    }
  }, [authState.token]);

  /**
   * Memuat ulang data pengguna (memoized untuk mencegah re-render berlebihan)
   */
  const refreshUsers = useCallback(async () => {
    await loadUsers();
  }, [loadUsers]);

  /**
   * Menghapus error message (memoized)
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /**
   * Load users saat hook pertama kali digunakan
   * Hanya load sekali saat mount atau token berubah
   */
  useEffect(() => {
    if (authState.token) {
      loadUsers();
    }
  }, [authState.token]);

  return {
    users,
    loading,
    error,
    loadUsers,
    refreshUsers,
    clearError
  };
};

export default useUserManagement;