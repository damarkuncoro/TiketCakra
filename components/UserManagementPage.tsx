import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Icon } from './Icon';
import { CreateUserForm, UserList, useUserManagement, User } from './user';

/**
 * Halaman manajemen pengguna - hanya dapat diakses oleh admin
 * Menggunakan komponen terpisah untuk create dan list users
 */
const UserManagementPage: React.FC = () => {
  const { authState } = useAuth();
  const { users, loading, error, refreshUsers, clearError } = useUserManagement();
  const [showCreateForm, setShowCreateForm] = useState(false);

  /**
   * Menangani ketika user berhasil dibuat
   */
  const handleUserCreated = () => {
    setShowCreateForm(false);
    refreshUsers();
  };

  /**
   * Menangani pembatalan create user
   */
  const handleCreateCancel = () => {
    setShowCreateForm(false);
  };





  // useEffect dihapus karena useUserManagement sudah menangani loading awal

  // Cek apakah user adalah admin
  if (authState.user?.role !== 'ADMIN') {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-8">
          <div className="text-center">
            <Icon name="fas fa-exclamation-triangle" className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              Akses Ditolak
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Anda tidak memiliki izin untuk mengakses halaman ini.
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Hanya administrator yang dapat mengelola pengguna.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Manajemen Pengguna
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Kelola pengguna sistem dan hak akses mereka
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <div className="flex justify-between items-center">
            <p className="text-red-600 dark:text-red-400">{error}</p>
            <button
              onClick={clearError}
              className="text-red-400 hover:text-red-600 dark:text-red-300 dark:hover:text-red-100"
            >
              <Icon name="fas fa-times" className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="mb-6 flex justify-between items-center">
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-200 flex items-center space-x-2"
        >
          <Icon name="fas fa-plus" className="w-4 h-4" />
          <span>Tambah Pengguna</span>
        </button>
        
        <button
          onClick={refreshUsers}
          disabled={loading}
          className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors duration-200 flex items-center space-x-2 disabled:opacity-50"
        >
          <Icon name={loading ? "fas fa-spinner fa-spin" : "fas fa-sync-alt"} className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Create User Form */}
      {showCreateForm && (
        <CreateUserForm
          onUserCreated={handleUserCreated}
          onCancel={handleCreateCancel}
        />
      )}

      {/* Users List */}
      <UserList
        users={users}
        loading={loading}
        onRefresh={refreshUsers}
      />
    </div>
  );
};

export default UserManagementPage;