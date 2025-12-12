import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Icon } from '../layout/Icon';

interface CreateUserFormProps {
  onUserCreated: () => void;
  onCancel: () => void;
}

interface NewUserData {
  username: string;
  email: string;
  password: string;
  role: 'ADMIN' | 'OPERATOR';
}

/**
 * Komponen form untuk membuat pengguna baru
 * Menangani validasi, pengiriman data, dan error handling
 */
const CreateUserForm: React.FC<CreateUserFormProps> = ({ onUserCreated, onCancel }) => {
  console.log('🚀 CreateUserForm: Component rendered');
  
  const { authState } = useAuth();
  const [newUser, setNewUser] = useState<NewUserData>({
    username: '',
    email: '',
    password: '',
    role: 'OPERATOR'
  });
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  console.log('📊 CreateUserForm: State values', {
    newUser,
    error,
    isSubmitting,
    hasToken: !!authState.token
  });

  /**
   * Menangani pengiriman form untuk membuat pengguna baru
   */
  const handleSubmit = async (e: React.FormEvent) => {
    console.log('📝 CreateUserForm: handleSubmit called', { newUser });
    e.preventDefault();
    
    // Validasi token sebelum mengirim request
    if (!authState.token) {
      console.log('❌ CreateUserForm: No auth token found');
      setError('Token autentikasi tidak ditemukan. Silakan login ulang.');
      return;
    }
    
    console.log('🔄 CreateUserForm: Starting submission process');
    setIsSubmitting(true);
    setError(null);
    
    try {
      console.log('🌐 CreateUserForm: Sending API request to register user');
      const response = await fetch('http://localhost:3001/api/auth/register', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authState.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newUser)
      });
      
      console.log('📡 CreateUserForm: API response received', { status: response.status, ok: response.ok });

      if (!response.ok) {
        console.log('❌ CreateUserForm: API request failed', { status: response.status });
        const errorData = await response.json();
        console.log('❌ CreateUserForm: Error data received', errorData);
        
        // Handle specific error cases
        if (response.status === 401) {
          console.log('🔐 CreateUserForm: Authentication error');
          setError('Sesi Anda telah berakhir. Silakan login ulang.');
        } else if (response.status === 403) {
          console.log('🚫 CreateUserForm: Authorization error');
          setError('Anda tidak memiliki izin untuk melakukan tindakan ini.');
        } else {
          console.log('💥 CreateUserForm: General error');
          setError(errorData.error || `Gagal membuat pengguna (${response.status})`);
        }
        return;
      }

      // Reset form dan notify parent
      console.log('✅ CreateUserForm: User created successfully, resetting form');
      setNewUser({
        username: '',
        email: '',
        password: '',
        role: 'OPERATOR'
      });
      
      console.log('🔄 CreateUserForm: Calling onUserCreated callback');
      onUserCreated();
      
      console.log('🎉 CreateUserForm: Showing success alert');
      alert('Pengguna berhasil dibuat!');
    } catch (err) {
      console.log('💥 CreateUserForm: Exception caught', err);
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      console.log('🔄 CreateUserForm: Submission process completed');
      setIsSubmitting(false);
    }
  };

  /**
   * Menangani perubahan input form
   */
  const handleInputChange = (field: keyof NewUserData, value: string) => {
    console.log('📝 CreateUserForm: Input changed', { field, value: field === 'password' ? '***' : value });
    setNewUser(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="p-6">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Tambah Pengguna Baru
        </h3>
        
        {/* Error Message */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Username
              </label>
              <input
                type="text"
                value={newUser.username}
                onChange={(e) => handleInputChange('username', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                required
                disabled={isSubmitting}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Email
              </label>
              <input
                type="email"
                value={newUser.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                required
                disabled={isSubmitting}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Password
              </label>
              <input
                type="password"
                value={newUser.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                required
                disabled={isSubmitting}
                minLength={6}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Role
              </label>
              <select
                value={newUser.role}
                onChange={(e) => handleInputChange('role', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                disabled={isSubmitting}
              >
                <option value="OPERATOR">Operator</option>
                <option value="ADMIN">Administrator</option>
              </select>
            </div>
          </div>
          
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => {
                console.log('❌ CreateUserForm: Cancel button clicked');
                onCancel();
              }}
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded-md shadow-sm hover:bg-gray-50 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 flex items-center space-x-2"
            >
              {isSubmitting && <Icon name="fas fa-spinner fa-spin" className="w-4 h-4" />}
              <span>{isSubmitting ? 'Menyimpan...' : 'Simpan'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateUserForm;