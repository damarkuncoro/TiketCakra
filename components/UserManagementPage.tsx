import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Icon } from '../components/shared/Icon';
import { CreateUserForm, UserList, useUserManagement, User } from './user';
import { useNotification } from '../hooks/useNotification';
import { LoadingSpinner, ErrorMessage, SearchInput, SuccessMessage } from './customer/components';

/**
 * Halaman manajemen pengguna - hanya dapat diakses oleh admin
 * Menggunakan desain yang seragam dengan CustomersPage
 */
const UserManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const { authState } = useAuth();
  const { users, loading, error, refreshUsers, clearError } = useUserManagement();
  const { notification, showSuccess, hideNotification } = useNotification();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  /**
   * Filter users berdasarkan search term
   */
  const filteredUsers = useMemo(() => {
    if (!searchTerm) return users;
    
    return users.filter(user => 
      user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.role.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [users, searchTerm]);

  /**
   * Menangani ketika user berhasil dibuat
   */
  const handleUserCreated = () => {
    setShowCreateForm(false);
    refreshUsers();
    showSuccess('User berhasil dibuat!');
  };

  /**
   * Menangani pembatalan create user
   */
  const handleCreateCancel = () => {
    setShowCreateForm(false);
  };

  /**
   * Handle navigasi ke profile user
   */
  const handleUserClick = (userId: string) => {
    navigate(`/users/${userId}`);
  };

  // Cek apakah user adalah admin
  if (authState.user?.role !== 'ADMIN') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4 py-8">
          <ErrorMessage
            title="Akses Ditolak"
            message="Anda tidak memiliki izin untuk mengakses halaman ini. Hanya administrator yang dapat mengelola pengguna."
            variant="error"
            action={
              <button
                onClick={() => navigate('/')}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
              >
                Kembali ke Dashboard
              </button>
            }
          />
        </div>
      </div>
    );
  }

  if (loading) {
    return <LoadingSpinner message="Memuat data pengguna..." />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500">
                <Icon name="fas fa-users-cog" className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Manajemen Pengguna</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  Kelola pengguna sistem dan hak akses mereka
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white px-6 py-3 rounded-lg hover:from-purple-600 hover:to-indigo-600 transition-all duration-200 flex items-center gap-2 shadow-lg"
            >
              <Icon name="fas fa-plus" className="w-5 h-5" />
              Tambah Pengguna
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <SearchInput
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="Cari berdasarkan username, email, atau role..."
                size="lg"
              />
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600 dark:text-gray-400">Total: {filteredUsers.length} pengguna</span>
              <button
                onClick={refreshUsers}
                disabled={loading}
                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 transition-colors flex items-center gap-2"
              >
                <Icon name={loading ? "fas fa-spinner fa-spin" : "fas fa-sync-alt"} className="w-4 h-4" />
                Refresh
              </button>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <ErrorMessage
            title="Terjadi Kesalahan"
            message={error}
            variant="error"
            className="mb-8"
            onClose={clearError}
          />
        )}

        {/* Success Message */}
        {notification.show && notification.variant === 'success' && (
          <SuccessMessage
            title={notification.title || 'Berhasil'}
            message={notification.message}
            variant="success"
            className="mb-8"
            onClose={hideNotification}
          />
        )}

        {/* Create User Form */}
        {showCreateForm && (
          <div className="mb-8">
            <CreateUserForm
              onUserCreated={handleUserCreated}
              onCancel={handleCreateCancel}
            />
          </div>
        )}

        {/* Users List */}
        <UserList
          users={filteredUsers}
          loading={loading}
          onRefresh={refreshUsers}
          onUserClick={handleUserClick}
        />
      </div>
    </div>
  );
};

export default UserManagementPage;