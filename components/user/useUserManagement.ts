import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { UserService, UpdateUserData } from '../../services/userService';
import { User } from '../../types';

/**
 * Custom hook untuk mengelola operasi user management
 * Menyediakan state dan fungsi untuk load, create, update, delete users
 */
export const useUserManagement = () => {
  console.log('🚀 useUserManagement: Hook initialized');
  
  const { authState } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  console.log('📊 useUserManagement: State values', {
    usersCount: users.length,
    loading,
    error,
    hasToken: !!authState.token
  });

  /**
   * Memuat daftar pengguna dari API (memoized)
   */
  const loadUsers = useCallback(async () => {
    console.log('📥 useUserManagement: loadUsers called');
    
    // Validasi token sebelum mengirim request
    if (!authState.token) {
      console.log('❌ useUserManagement: No auth token found');
      setError('Token autentikasi tidak ditemukan. Silakan login ulang.');
      return;
    }

    console.log('🔄 useUserManagement: Starting to load users');
    setLoading(true);
    setError(null);

    try {
      console.log('🌐 useUserManagement: Calling UserService.getAllUsers');
      const data = await UserService.getAllUsers();
      console.log('📡 useUserManagement: Users data received', { count: Array.isArray(data) ? data.length : 0 });
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.log('❌ useUserManagement: Error loading users', err);
      if (err instanceof Error) {
        if (err.message.includes('401')) {
          console.log('🔐 useUserManagement: Authentication error');
          setError('Sesi Anda telah berakhir. Silakan login ulang.');
        } else if (err.message.includes('403')) {
          console.log('🚫 useUserManagement: Authorization error');
          setError('Anda tidak memiliki izin untuk mengakses data pengguna.');
        } else {
          console.log('💥 useUserManagement: General error');
          setError(err.message);
        }
      } else {
        console.log('💥 useUserManagement: Unknown error');
        setError('Terjadi kesalahan saat memuat data');
      }
    } finally {
      console.log('🔄 useUserManagement: Load users completed');
      setLoading(false);
    }
  }, [authState.token]);

  /**
   * Memuat ulang data pengguna (memoized untuk mencegah re-render berlebihan)
   */
  const refreshUsers = useCallback(async () => {
    console.log('🔄 useUserManagement: refreshUsers called');
    await loadUsers();
  }, [loadUsers]);

  /**
   * Menghapus error message (memoized)
   */
  const clearError = useCallback(() => {
    console.log('🧹 useUserManagement: clearError called');
    setError(null);
  }, []);

  /**
   * Memperbarui data user berdasarkan ID
   */
  const updateUser = useCallback(async (userId: string, userData: UpdateUserData) => {
    console.log('✏️ useUserManagement: updateUser called', { userId, userData });
    
    if (!authState.token) {
      console.log('❌ useUserManagement: No auth token found');
      throw new Error('Token autentikasi tidak ditemukan. Silakan login ulang.');
    }

    try {
      console.log('🌐 useUserManagement: Calling UserService.updateUser');
      const updatedUser = await UserService.updateUser(userId, userData);
      console.log('✅ useUserManagement: User updated successfully', { userId });
      
      // Update local state
      console.log('🔄 useUserManagement: Updating local state');
      setUsers(prevUsers => 
        prevUsers.map(user => 
          user.id === userId ? updatedUser : user
        )
      );

      return updatedUser;
    } catch (err) {
      console.log('❌ useUserManagement: Error updating user', err);
      throw err instanceof Error ? err : new Error('Terjadi kesalahan saat memperbarui pengguna');
    }
  }, [authState.token]);

  /**
   * Menghapus user berdasarkan ID
   */
  const deleteUser = useCallback(async (userId: string) => {
    console.log('🗑️ useUserManagement: deleteUser called', { userId });
    
    if (!authState.token) {
      console.log('❌ useUserManagement: No auth token found');
      throw new Error('Token autentikasi tidak ditemukan. Silakan login ulang.');
    }

    try {
      console.log('🌐 useUserManagement: Calling UserService.deleteUser');
      await UserService.deleteUser(userId);
      console.log('✅ useUserManagement: User deleted successfully', { userId });
      
      // Update local state
      console.log('🔄 useUserManagement: Updating local state');
      setUsers(prevUsers => prevUsers.filter(user => user.id !== userId));
    } catch (err) {
      console.log('❌ useUserManagement: Error deleting user', err);
      throw err instanceof Error ? err : new Error('Terjadi kesalahan saat menghapus pengguna');
    }
  }, [authState.token]);

  /**
   * Load users saat hook pertama kali digunakan
   * Hanya load sekali saat mount atau token berubah
   */
  useEffect(() => {
    console.log('🔄 useUserManagement: useEffect triggered', { hasToken: !!authState.token });
    if (authState.token) {
      console.log('🚀 useUserManagement: Token found, loading users');
      loadUsers();
    } else {
      console.log('❌ useUserManagement: No token found, skipping load');
    }
  }, [authState.token, loadUsers]);

  return {
    users,
    loading,
    error,
    loadUsers,
    refreshUsers,
    clearError,
    updateUser,
    deleteUser
  };
};

export default useUserManagement;