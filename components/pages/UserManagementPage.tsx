import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Icon } from '../layout/Icon';
import { CreateUserForm, UserList, useUserManagement, User } from '../user';
import { useNotification } from '../../hooks/useNotification';
import { LoadingSpinner, ErrorMessage, SearchInput, SuccessMessage } from '../customer/components';

/**
 * Halaman manajemen pengguna - hanya dapat diakses oleh admin
 * Menggunakan desain yang seragam dengan CustomersPage
 */
const UserManagementPage: React.FC = () => {
  console.log('🚀 UserManagementPage: Component rendered');
  
  const navigate = useNavigate();
  const { authState } = useAuth();
  const { users, loading, error, refreshUsers, clearError } = useUserManagement();
  const { notification, showSuccess, hideNotification } = useNotification();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  console.log('📊 UserManagementPage: State values', {
    usersCount: users?.length || 0,
    loading,
    error,
    showCreateForm,
    searchTerm,
    userRole: authState.user?.role
  });

  /**
   * Filter users berdasarkan search term
   */
  const filteredUsers = useMemo(() => {
    console.log('🔍 UserManagementPage: Filtering users', { searchTerm, totalUsers: users?.length || 0 });
    
    if (!searchTerm) {
      console.log('✅ UserManagementPage: No search term, returning all users');
      return users;
    }
    
    const filtered = users.filter(user => 
      user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.role.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    console.log('✅ UserManagementPage: Filtered users', { filteredCount: filtered.length });
    return filtered;
  }, [users, searchTerm]);

  /**
   * Menangani ketika user berhasil dibuat
   */
  const handleUserCreated = () => {
    console.log('✅ UserManagementPage: handleUserCreated called');
    
    console.log('🔄 UserManagementPage: Hiding create form');
    setShowCreateForm(false);
    
    console.log('🔄 UserManagementPage: Refreshing users list');
    refreshUsers();
    
    console.log('🎉 UserManagementPage: Showing success message');
    showSuccess('User berhasil dibuat!');
  };

  /**
   * Menangani pembatalan create user
   */
  const handleCreateCancel = () => {
    console.log('❌ UserManagementPage: handleCreateCancel called');
    console.log('🔄 UserManagementPage: Hiding create form');
    setShowCreateForm(false);
  };

  /**
   * Handle navigasi ke profile user
   */
  const handleUserClick = (userId: string) => {
    console.log('👤 UserManagementPage: handleUserClick called', { userId });
    console.log('🔄 UserManagementPage: Navigating to user profile');
    navigate(`/users/${userId}`);
  };

  // Cek apakah user adalah admin
  if (authState.user?.role !== 'ADMIN') {
    console.log('🚫 UserManagementPage: Access denied - user is not admin', { userRole: authState.user?.role });
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4 py-8">
          <ErrorMessage
            title="Akses Ditolak"
            message="Anda tidak memiliki izin untuk mengakses halaman ini. Hanya administrator yang dapat mengelola pengguna."
            variant="error"
            action={
              <button
                onClick={() => {
                  console.log('🏠 UserManagementPage: Navigating back to dashboard');
                  navigate('/');
                }}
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
    console.log('⏳ UserManagementPage: Loading state - showing spinner');
    return <LoadingSpinner message="Memuat data pengguna..." />;
  }
  
  console.log('✅ UserManagementPage: Rendering main content');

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
              onClick={() => {
                console.log('➕ UserManagementPage: Toggle create form button clicked', { currentState: showCreateForm });
                setShowCreateForm(!showCreateForm);
              }}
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
                onChange={(value) => {
                  console.log('🔍 UserManagementPage: Search term changed', { newValue: value });
                  setSearchTerm(value);
                }}
                placeholder="Cari berdasarkan username, email, atau role..."
                size="lg"
              />
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600 dark:text-gray-400">Total: {filteredUsers.length} pengguna</span>
              <button
                onClick={() => {
                  console.log('🔄 UserManagementPage: Refresh button clicked');
                  refreshUsers();
                }}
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
            onClose={() => {
              console.log('❌ UserManagementPage: Clearing error message');
              clearError();
            }}
          />
        )}

        {/* Success Message */}
        {notification.show && notification.variant === 'success' && (
          <SuccessMessage
            title={notification.title || 'Berhasil'}
            message={notification.message}
            variant="success"
            className="mb-8"
            onClose={() => {
              console.log('✅ UserManagementPage: Hiding success notification');
              hideNotification();
            }}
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