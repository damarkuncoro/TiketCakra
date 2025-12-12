import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useUserManagement } from './useUserManagement';
import { useNotification } from '../../hooks/useNotification';
import { User } from '../../types';
import { Icon } from '../layout/Icon';
import { LoadingSpinner, ErrorMessage, SuccessMessage } from '../customer/components';
import { formatDate } from '../customer/utils/customerUtils';

/**
 * Komponen halaman profile/details user
 * Menampilkan informasi lengkap user secara detail
 * Menggunakan desain yang seragam dengan CustomerProfile
 */
export const UserProfile: React.FC = () => {
  console.log('🔍 UserProfile: Component rendered');
  
  const { id } = useParams<{ id: string }>();
  console.log('🔍 UserProfile: URL params ID:', id);
  
  const navigate = useNavigate();
  const { users, loading, error, deleteUser } = useUserManagement();
  const { notification, showSuccess, showError, hideNotification } = useNotification();
  const [user, setUser] = useState<User | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  console.log('🔍 UserProfile: State values:', {
    usersCount: users.length,
    loading,
    error,
    user: user ? { id: user.id, username: user.username } : null,
    isDeleting,
    showDeleteConfirm
  });

  /**
   * Effect untuk mencari user berdasarkan ID
   */
  useEffect(() => {
    console.log('🔍 UserProfile: useEffect triggered', { id, usersLength: users.length });
    
    if (id && users.length > 0) {
      const foundUser = users.find(u => u.id === id);
      console.log('🔍 UserProfile: Searching for user with ID:', id);
      console.log('🔍 UserProfile: Found user:', foundUser ? { id: foundUser.id, username: foundUser.username } : null);
      setUser(foundUser || null);
    }
  }, [id, users]);

  /**
   * Handle navigasi kembali ke halaman users
   */
  const handleBack = () => {
    console.log('🔍 UserProfile: handleBack clicked - navigating to /users');
    navigate('/users');
  };

  /**
   * Handle navigasi ke halaman edit user
   */
  const handleEdit = () => {
    console.log('🔍 UserProfile: handleEdit clicked', { user: user ? { id: user.id, username: user.username } : null });
    
    if (user) {
      console.log('🔍 UserProfile: Navigating to edit page:', `/users/${user.id}/edit`);
      navigate(`/users/${user.id}/edit`);
    } else {
      console.warn('🔍 UserProfile: Cannot edit - no user found');
    }
  };

  /**
   * Handle konfirmasi delete user
   */
  const handleDeleteConfirm = () => {
    console.log('🔍 UserProfile: handleDeleteConfirm clicked - showing delete confirmation');
    setShowDeleteConfirm(true);
  };

  /**
   * Handle cancel delete user
   */
  const handleDeleteCancel = () => {
    console.log('🔍 UserProfile: handleDeleteCancel clicked - hiding delete confirmation');
    setShowDeleteConfirm(false);
  };

  /**
   * Handle delete user
   */
  const handleDelete = async () => {
    console.log('🔍 UserProfile: handleDelete started', { user: user ? { id: user.id, username: user.username } : null });
    
    if (!user) {
      console.warn('🔍 UserProfile: Cannot delete - no user found');
      return;
    }

    console.log('🔍 UserProfile: Setting isDeleting to true');
    setIsDeleting(true);
    
    try {
      console.log('🔍 UserProfile: Calling deleteUser API for user:', user.id);
      await deleteUser(user.id);
      
      console.log('🔍 UserProfile: User deleted successfully, showing success message');
      showSuccess(`User ${user.username} berhasil dihapus!`);
      
      console.log('🔍 UserProfile: Hiding delete confirmation and navigating to /users');
      setShowDeleteConfirm(false);
      navigate('/users');
    } catch (error) {
      console.error('🔍 UserProfile: Error deleting user:', error);
      showError('Gagal menghapus user. Silakan coba lagi.');
    } finally {
      console.log('🔍 UserProfile: Setting isDeleting to false');
      setIsDeleting(false);
    }
  };

  /**
   * Format tanggal untuk tampilan
   */
  const formatDate = (dateString: string) => {
    console.log('🔍 UserProfile: formatDate called with:', dateString);
    const formatted = new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    console.log('🔍 UserProfile: formatDate result:', formatted);
    return formatted;
  };

  /**
   * Get role badge color
   */
  const getRoleBadgeColor = (role: string) => {
    console.log('🔍 UserProfile: getRoleBadgeColor called with role:', role);
    let color;
    switch (role) {
      case 'ADMIN':
        color = 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300';
        break;
      case 'OPERATOR':
        color = 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
        break;
      default:
        color = 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300';
    }
    console.log('🔍 UserProfile: getRoleBadgeColor result:', color);
    return color;
  };

  /**
   * Get status badge color
   */
  const getStatusBadgeColor = (isActive: boolean) => {
    console.log('🔍 UserProfile: getStatusBadgeColor called with isActive:', isActive);
    const color = isActive
      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
      : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
    console.log('🔍 UserProfile: getStatusBadgeColor result:', color);
    return color;
  };

  /**
   * Render loading state
   */
  if (loading) {
    return <LoadingSpinner message="Memuat data pengguna..." />;
  }

  /**
   * Render user not found state
   */
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4 py-8">
          <ErrorMessage
            title="Pengguna Tidak Ditemukan"
            message="Pengguna yang Anda cari tidak ditemukan atau telah dihapus."
            variant="error"
            action={
              <button
                onClick={handleBack}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
              >
                Kembali ke Daftar Pengguna
              </button>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => {
                  console.log('🔍 UserProfile: Back button clicked');
                  handleBack();
                }}
                className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700 rounded-lg transition-all duration-200"
              >
                <Icon name="fas fa-arrow-left" className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500">
                  <span className="text-white font-bold text-2xl">
                    {user.username.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
                    {user.username}
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400 mt-1">
                    {user.email}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      user.isActive 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                        : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                    }`}>
                      <Icon name={user.isActive ? 'fas fa-check-circle' : 'fas fa-times-circle'} className="w-3 h-3 mr-1" />
                      {user.isActive ? 'Aktif' : 'Nonaktif'}
                    </span>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      user.role === 'ADMIN' 
                        ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300'
                        : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                    }`}>
                      <Icon name={user.role === 'ADMIN' ? 'fas fa-crown' : 'fas fa-user'} className="w-3 h-3 mr-1" />
                      {user.role === 'ADMIN' ? 'Administrator' : 'Pengguna'}
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      Bergabung sejak {formatDate(user.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  console.log('🔍 UserProfile: Edit button clicked');
                  handleEdit();
                }}
                className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors"
              >
                <Icon name="fas fa-edit" className="w-4 h-4" />
                Edit
              </button>
              <button
                onClick={() => {
                  console.log('🔍 UserProfile: Delete button clicked');
                  handleDeleteConfirm();
                }}
                className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                <Icon name="fas fa-trash" className="w-4 h-4" />
                Hapus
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
          />
        )}

        {/* Success Notification */}
        {notification.show && notification.variant === 'success' && (
          <SuccessMessage
            title={notification.title || "Berhasil!"}
            message={notification.message}
            className="mb-8"
            onClose={hideNotification}
          />
        )}

        {/* User Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Informasi Dasar */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                  <Icon name="fas fa-user" className="w-5 h-5 text-blue-500" />
                  Informasi Dasar
                </h2>
              </div>
              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Username
                    </label>
                    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <Icon name="fas fa-user" className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-900 dark:text-white font-medium">{user.username}</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Email
                    </label>
                    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <Icon name="fas fa-envelope" className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-900 dark:text-white font-medium">{user.email}</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Role
                    </label>
                    <div className="flex items-center gap-3">
                      <span className={`inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium ${
                        user.role === 'ADMIN' 
                          ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300'
                          : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                      }`}>
                        <Icon name={user.role === 'ADMIN' ? 'fas fa-crown' : 'fas fa-user'} className="w-4 h-4 mr-2" />
                        {user.role === 'ADMIN' ? 'Administrator' : 'Pengguna'}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Status
                    </label>
                    <div className="flex items-center gap-3">
                      <span className={`inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium ${
                        user.isActive 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                          : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                      }`}>
                        <Icon name={user.isActive ? 'fas fa-check-circle' : 'fas fa-times-circle'} className="w-4 h-4 mr-2" />
                        {user.isActive ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Informasi Waktu */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <Icon name="fas fa-info-circle" className="w-5 h-5 text-blue-500" />
                  Informasi Sistem
                </h3>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Tanggal Dibuat
                  </label>
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <Icon name="fas fa-calendar-plus" className="w-4 h-4" />
                    <span>{formatDate(user.createdAt)}</span>
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                    {new Date(user.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Terakhir Diperbarui
                  </label>
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <Icon name="fas fa-calendar-edit" className="w-4 h-4" />
                    <span>{formatDate(user.updatedAt)}</span>
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                    {new Date(user.updatedAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    ID Pengguna
                  </label>
                  <div className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-700 rounded text-xs font-mono text-gray-600 dark:text-gray-400">
                    <Icon name="fas fa-hashtag" className="w-3 h-3" />
                    <span className="break-all">{user.id}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <Icon name="fas fa-bolt" className="w-5 h-5 text-yellow-500" />
                  Quick Actions
                </h3>
              </div>
              <div className="p-6 space-y-3">
                <button
                  onClick={() => {
                    console.log('🔍 UserProfile: Quick action Edit User clicked');
                    handleEdit();
                  }}
                  className="w-full flex items-center gap-3 p-3 text-left bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/30 transition-colors"
                >
                  <Icon name="fas fa-edit" className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                  <div>
                    <p className="font-medium text-amber-800 dark:text-amber-200">Edit User</p>
                    <p className="text-sm text-amber-600 dark:text-amber-400">Ubah informasi user</p>
                  </div>
                </button>
                
                <button
                  onClick={() => {
                    console.log('🔍 UserProfile: Send Email button clicked', { email: user.email });
                    window.open(`mailto:${user.email}`);
                  }}
                  className="w-full flex items-center gap-3 p-3 text-left bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                >
                  <Icon name="fas fa-envelope" className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <div>
                    <p className="font-medium text-blue-800 dark:text-blue-200">Kirim Email</p>
                    <p className="text-sm text-blue-600 dark:text-blue-400">Hubungi via email</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
              <div className="flex items-center gap-3 mb-4">
                <Icon name="fas fa-exclamation-triangle" className="w-6 h-6 text-red-500" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Konfirmasi Hapus
                </h3>
              </div>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Apakah Anda yakin ingin menghapus user <strong>{user.username}</strong>? 
                Tindakan ini tidak dapat dibatalkan.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    console.log('🔍 UserProfile: Delete confirmation Cancel button clicked');
                    handleDeleteCancel();
                  }}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={() => {
                    console.log('🔍 UserProfile: Delete confirmation Delete button clicked');
                    handleDelete();
                  }}
                  disabled={isDeleting}
                  className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:opacity-50 transition-colors flex items-center gap-2"
                >
                  {isDeleting && <Icon name="fas fa-spinner fa-spin" className="w-4 h-4" />}
                  {isDeleting ? 'Menghapus...' : 'Hapus'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProfile;