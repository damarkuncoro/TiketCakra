import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { User } from '../../types';
import { useUserManagement } from './useUserManagement';
import { UpdateUserData } from '../../services/userService';
import { useNotification } from '../../hooks/useNotification';
import { Icon } from '../layout/Icon';
import { LoadingSpinner, ErrorMessage, SuccessMessage } from '../customer/components';
import { formatDate } from '../customer/utils/customerUtils';

/**
 * Komponen untuk mengedit user yang sudah ada
 * Bertanggung jawab untuk menampilkan form edit dan menangani update user
 */
const EditUser: React.FC = () => {
  console.log('🔍 EditUser: Component rendered');
  
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  console.log('🔍 EditUser: URL params ID:', id);
  
  const { users, updateUser, loading, error } = useUserManagement();
  const { notification, showSuccess, hideNotification } = useNotification();

  const [user, setUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    fullName: '',
    role: 'OPERATOR' as 'ADMIN' | 'OPERATOR'
  });

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  console.log('🔍 EditUser: State values:', {
    usersCount: users.length,
    loading,
    error,
    user: user ? { id: user.id, username: user.username } : null,
    isSubmitting,
    isLoading,
    validationErrorsCount: Object.keys(validationErrors).length
  });

  /**
   * Load user data saat komponen mount
   */
  useEffect(() => {
    console.log('🔍 EditUser: useEffect triggered', { id, usersLength: users.length });
    
    if (id && users.length > 0) {
      const foundUser = users.find(u => u.id === id);
      console.log('🔍 EditUser: Searching for user with ID:', id);
      console.log('🔍 EditUser: Found user:', foundUser ? { id: foundUser.id, username: foundUser.username, fullName: foundUser.fullName } : null);
      
      if (foundUser) {
        setUser(foundUser);
        const initialFormData = {
          username: foundUser.username,
          email: foundUser.email,
          fullName: foundUser.fullName,
          role: foundUser.role
        };
        console.log('🔍 EditUser: Setting initial form data:', initialFormData);
        setFormData(initialFormData);
      }
      console.log('🔍 EditUser: Setting isLoading to false');
      setIsLoading(false);
    }
  }, [id, users]);

  /**
   * Handle perubahan input form
   */
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    console.log('🔍 EditUser: Input changed', { field: name, value, previousValue: formData[name as keyof typeof formData] });
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear validation error untuk field yang sedang diubah
    if (validationErrors[name]) {
      console.log('🔍 EditUser: Clearing validation error for field:', name);
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  /**
   * Validasi form data
   */
  const validateForm = () => {
    console.log('🔍 EditUser: validateForm called with data:', formData);
    const errors: Record<string, string> = {};

    if (!formData.username.trim()) {
      errors.username = 'Username wajib diisi';
      console.log('🔍 EditUser: Validation error - username empty');
    } else if (formData.username.length < 3) {
      errors.username = 'Username minimal 3 karakter';
      console.log('🔍 EditUser: Validation error - username too short:', formData.username.length);
    }

    if (!formData.email.trim()) {
      errors.email = 'Email wajib diisi';
      console.log('🔍 EditUser: Validation error - email empty');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Format email tidak valid';
      console.log('🔍 EditUser: Validation error - invalid email format:', formData.email);
    }

    if (!formData.fullName.trim()) {
      errors.fullName = 'Nama lengkap wajib diisi';
      console.log('🔍 EditUser: Validation error - fullName empty');
    }

    console.log('🔍 EditUser: validateForm result:', { errorsCount: Object.keys(errors).length, errors });
    return errors;
  };

  /**
   * Handle submit form
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('🔄 EditUser: Tombol Update User diklik', {
      userId: user?.id,
      userName: user?.fullName,
      formData: formData
    });
    
    if (!user) {
      console.log('❌ EditUser: User tidak ditemukan');
      return;
    }

    console.log('🔍 EditUser: Memulai validasi form data');
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      console.log('❌ EditUser: Validasi form gagal', errors);
      setValidationErrors(errors);
      return;
    }
    console.log('✅ EditUser: Validasi form berhasil');

    console.log('🚀 EditUser: Memulai proses update user ke backend');
    setIsSubmitting(true);
    try {
      const updateData: UpdateUserData = {
        username: formData.username,
        email: formData.email
      };

      console.log('📤 EditUser: Mengirim data update ke useUserManagement hook', updateData);
      await updateUser(user.id, updateData);
      
      console.log('✅ EditUser: Update user berhasil, data terbaru:', {
        id: user.id,
        fullName: formData.fullName,
        username: formData.username
      });
      
      console.log('📢 EditUser: Menampilkan notifikasi sukses');
      showSuccess('User berhasil diupdate!');
      
      console.log('🔄 EditUser: Navigasi kembali ke halaman user profile');
      navigate(`/users/${user.id}`);
    } catch (error) {
      console.error('❌ EditUser: Error saat update user:', error);
      console.log('📢 EditUser: Error akan ditampilkan melalui error state');
    } finally {
      setIsSubmitting(false);
      console.log('🏁 EditUser: Proses handleSubmit selesai');
    }
  };

  /**
   * Handle cancel dan kembali ke halaman users
   */
  const handleCancel = () => {
    console.log('🔍 EditUser: handleCancel clicked - navigating to /users');
    navigate('/users');
  };

  if (loading || isLoading) {
    return <LoadingSpinner message="Memuat data user..." />;
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4 py-8">
          <ErrorMessage
            title="User Tidak Ditemukan"
            message="User yang Anda cari tidak ditemukan atau telah dihapus."
            variant="error"
            action={
              <button
                onClick={() => navigate('/users')}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
              >
                Kembali ke Daftar User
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
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                console.log('🔍 EditUser: Back button clicked');
                handleCancel();
              }}
              className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700 rounded-lg transition-all duration-200"
            >
              <Icon name="fas fa-arrow-left" className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-4">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500">
                <Icon name="fas fa-user-edit" className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Edit User</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  Edit informasi user: {user.fullName} ({user.username})
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <ErrorMessage
            title="Gagal Mengupdate User"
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

        {/* Form */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
          <form onSubmit={handleSubmit} className="p-8">
            {/* User Info */}
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 flex items-center justify-center">
                  <span className="text-white font-semibold text-lg">{user.fullName.charAt(0).toUpperCase()}</span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">{user.fullName}</h3>
                  <p className="text-sm font-mono text-gray-500 dark:text-gray-400">{user.username}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">Dibuat: {formatDate(user.createdAt)}</p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Informasi Akun */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <Icon name="fas fa-user-circle" className="w-5 h-5 text-purple-500" />
                    Informasi Akun
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Username *
                      </label>
                      <input
                        type="text"
                        id="username"
                        name="username"
                        value={formData.username}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                          validationErrors.username ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Masukkan username"
                      />
                      {validationErrors.username && (
                        <p className="mt-1 text-sm text-red-600 dark:text-red-400">{validationErrors.username}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Email *
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                          validationErrors.email ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Masukkan email"
                      />
                      {validationErrors.email && (
                        <p className="mt-1 text-sm text-red-600 dark:text-red-400">{validationErrors.email}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Informasi Personal */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <Icon name="fas fa-id-card" className="w-5 h-5 text-indigo-500" />
                    Informasi Personal
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Nama Lengkap *
                      </label>
                      <input
                        type="text"
                        id="fullName"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                          validationErrors.fullName ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Masukkan nama lengkap"
                      />
                      {validationErrors.fullName && (
                        <p className="mt-1 text-sm text-red-600 dark:text-red-400">{validationErrors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="role" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Role *
                      </label>
                      <select
                        id="role"
                        name="role"
                        value={formData.role}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 dark:bg-gray-700 dark:text-white"
                      >
                        <option value="OPERATOR">Operator</option>
                        <option value="ADMIN">Admin</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex flex-col sm:flex-row gap-4 pt-8 mt-8 border-t border-gray-200 dark:border-gray-600">
              <button
                type="button"
                onClick={() => {
                  console.log('🔘 EditUser: Tombol "Batal" diklik untuk user:', user?.fullName, '(ID:', user?.id, ')');
                  handleCancel();
                }}
                className="flex-1 sm:flex-none px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 font-medium"
                disabled={isSubmitting}
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                onClick={() => {
                  console.log('🔘 EditUser: Tombol "Update User" diklik untuk user:', user?.fullName, '(ID:', user?.id, ') dengan data:', {
                    fullName: formData.fullName,
                    username: formData.username,
                    email: formData.email,
                    role: formData.role
                  });
                }}
                className="flex-1 sm:flex-none bg-gradient-to-r from-purple-500 to-indigo-500 text-white px-8 py-3 rounded-lg hover:from-purple-600 hover:to-indigo-600 transition-all duration-200 font-medium shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <Icon name="fas fa-save" className="w-5 h-5" />
                    Update User
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Info */}
        <div className="mt-8 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-xl p-6">
          <div className="flex items-start gap-3">
            <Icon name="fas fa-info-circle" className="w-5 h-5 text-purple-500 mt-0.5" />
            <div>
              <h4 className="font-medium text-purple-900 dark:text-purple-100 mb-2">Informasi</h4>
              <ul className="text-sm text-purple-800 dark:text-purple-200 space-y-1">
                <li>• Perubahan data user akan mempengaruhi akses dan hak istimewa</li>
                <li>• Pastikan informasi yang dimasukkan sudah benar sebelum menyimpan</li>
                <li>• Perubahan role akan berlaku setelah user login ulang</li>
                <li>• Username harus unik dan tidak boleh sama dengan user lain</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditUser;