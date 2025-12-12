import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Icon } from '../layout/Icon';

interface User {
  id: string;
  username: string;
  email: string;
  role: 'ADMIN' | 'OPERATOR';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface UserListProps {
  users: User[];
  loading: boolean;
  onRefresh: () => void;
  onUserClick?: (userId: string) => void;
}

interface EditUserData {
  username: string;
  email: string;
}

/**
 * Komponen untuk menampilkan daftar pengguna dengan fitur edit, delete, dan toggle status
 * Menggunakan desain yang seragam dengan CustomersPage
 */
const UserList: React.FC<UserListProps> = ({ users, loading, onRefresh, onUserClick }) => {
  console.log('🚀 UserList: Component rendered', { usersCount: users.length, loading });
  
  const { authState } = useAuth();
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editUser, setEditUser] = useState<EditUserData>({ username: '', email: '' });
  const [error, setError] = useState<string | null>(null);
  
  console.log('📊 UserList: State values', {
    editingUser: editingUser?.id,
    editUser,
    error,
    hasToken: !!authState.token
  });

  /**
   * Memformat tanggal untuk ditampilkan
   */
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  /**
   * Memformat role untuk ditampilkan
   */
  const formatRole = (role: string) => {
    return role === 'ADMIN' ? 'Administrator' : 'Operator';
  };

  /**
   * Mendapatkan warna untuk role badge
   */
  const getRoleColor = (role: string) => {
    return role === 'ADMIN'
      ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
      : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
  };

  /**
   * Memulai edit pengguna
   */
  const startEditUser = (user: User) => {
    console.log('✏️ UserList: Starting edit user', { userId: user.id, username: user.username });
    setEditingUser(user);
    setEditUser({
      username: user.username,
      email: user.email
    });
    setError(null);
  };

  /**
   * Membatalkan edit pengguna
   */
  const cancelEditUser = () => {
    console.log('❌ UserList: Canceling edit user');
    setEditingUser(null);
    setEditUser({ username: '', email: '' });
    setError(null);
  };

  /**
   * Menyimpan perubahan pengguna
   */
  const saveEditUser = async () => {
    console.log('💾 UserList: saveEditUser called', { editingUser: editingUser?.id, editUser });
    if (!editingUser) {
      console.log('❌ UserList: No editing user found');
      return;
    }
    
    // Validasi token sebelum mengirim request
    if (!authState.token) {
      console.log('❌ UserList: No auth token found');
      setError('Token autentikasi tidak ditemukan. Silakan login ulang.');
      return;
    }
    
    try {
      console.log('🔄 UserList: Starting save process');
      setError(null);
      
      console.log('🌐 UserList: Sending API request to update user');
      const response = await fetch(`http://localhost:3001/api/auth/users/${editingUser.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${authState.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(editUser)
      });
      
      console.log('📡 UserList: API response received', { status: response.status, ok: response.ok });

      if (!response.ok) {
        console.log('❌ UserList: API request failed', { status: response.status });
        const errorData = await response.json();
        console.log('❌ UserList: Error data received', errorData);
        
        // Handle specific error cases
        if (response.status === 401) {
          console.log('🔐 UserList: Authentication error');
          setError('Sesi Anda telah berakhir. Silakan login ulang.');
        } else if (response.status === 403) {
          console.log('🚫 UserList: Authorization error');
          setError('Anda tidak memiliki izin untuk melakukan tindakan ini.');
        } else {
          console.log('💥 UserList: General error');
          setError(errorData.error || `Gagal memperbarui pengguna (${response.status})`);
        }
        return;
      }

      console.log('✅ UserList: User updated successfully');
      onRefresh();
      setEditingUser(null);
      setEditUser({ username: '', email: '' });
      
      console.log('🎉 UserList: Showing success alert');
      alert('Pengguna berhasil diperbarui!');
    } catch (err) {
      console.log('💥 UserList: Exception caught', err);
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    }
  };

  /**
   * Menghapus pengguna
   */
  const deleteUser = async (userId: string, username: string) => {
    console.log('🗑️ UserList: deleteUser called', { userId, username });
    if (!confirm(`Apakah Anda yakin ingin menghapus pengguna "${username}"?`)) {
      console.log('❌ UserList: Delete cancelled by user');
      return;
    }
    
    console.log('✅ UserList: Delete confirmed by user');
    
    // Validasi token sebelum mengirim request
    if (!authState.token) {
      console.log('❌ UserList: No auth token found');
      setError('Token autentikasi tidak ditemukan. Silakan login ulang.');
      return;
    }
    
    try {
      console.log('🔄 UserList: Starting delete process');
      setError(null);
      
      console.log('🌐 UserList: Sending API request to delete user');
      const response = await fetch(`http://localhost:3001/api/auth/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${authState.token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('📡 UserList: API response received', { status: response.status, ok: response.ok });

      if (!response.ok) {
        console.log('❌ UserList: API request failed', { status: response.status });
        const errorData = await response.json();
        console.log('❌ UserList: Error data received', errorData);
        
        // Handle specific error cases
        if (response.status === 401) {
          console.log('🔐 UserList: Authentication error');
          setError('Sesi Anda telah berakhir. Silakan login ulang.');
        } else if (response.status === 403) {
          console.log('🚫 UserList: Authorization error');
          setError('Anda tidak memiliki izin untuk melakukan tindakan ini.');
        } else {
          console.log('💥 UserList: General error');
          setError(errorData.error || `Gagal menghapus pengguna (${response.status})`);
        }
        return;
      }

      console.log('✅ UserList: User deleted successfully');
      onRefresh();
      
      console.log('🎉 UserList: Showing success alert');
      alert('Pengguna berhasil dihapus!');
    } catch (err) {
      console.log('💥 UserList: Exception caught', err);
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    }
  };

  /**
   * Toggle status aktif pengguna
   */
  const toggleUserStatus = async (userId: string, username: string, isActive: boolean) => {
    const action = isActive ? 'nonaktifkan' : 'aktifkan';
    console.log('🔄 UserList: toggleUserStatus called', { userId, username, isActive, action });
    
    if (!confirm(`Apakah Anda yakin ingin ${action} pengguna "${username}"?`)) {
      console.log('❌ UserList: Toggle status cancelled by user');
      return;
    }
    
    console.log('✅ UserList: Toggle status confirmed by user');
    
    // Validasi token sebelum mengirim request
    if (!authState.token) {
      console.log('❌ UserList: No auth token found');
      setError('Token autentikasi tidak ditemukan. Silakan login ulang.');
      return;
    }
    
    try {
      console.log('🔄 UserList: Starting toggle status process');
      setError(null);
      
      console.log('🌐 UserList: Sending API request to toggle user status');
      const response = await fetch(`http://localhost:3001/api/auth/users/${userId}/toggle-status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${authState.token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('📡 UserList: API response received', { status: response.status, ok: response.ok });

      if (!response.ok) {
        console.log('❌ UserList: API request failed', { status: response.status });
        const errorData = await response.json();
        console.log('❌ UserList: Error data received', errorData);
        
        // Handle specific error cases
        if (response.status === 401) {
          console.log('🔐 UserList: Authentication error');
          setError('Sesi Anda telah berakhir. Silakan login ulang.');
        } else if (response.status === 403) {
          console.log('🚫 UserList: Authorization error');
          setError('Anda tidak memiliki izin untuk melakukan tindakan ini.');
        } else {
          console.log('💥 UserList: General error');
          setError(errorData.error || `Gagal mengubah status pengguna (${response.status})`);
        }
        return;
      }

      console.log('✅ UserList: User status toggled successfully');
      onRefresh();
      
      console.log('🎉 UserList: Showing success alert');
      alert(`Pengguna berhasil di${action}!`);
    } catch (err) {
      console.log('💥 UserList: Exception caught', err);
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
      {/* Error Message */}
      {error && (
        <div className="p-6 bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800">
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}
      
      {loading ? (
        <div className="p-12 text-center">
          <div className="flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-700 mx-auto mb-6">
            <Icon name="fas fa-spinner fa-spin" className="w-10 h-10 text-purple-500" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">Memuat Data</h3>
          <p className="text-gray-500 dark:text-gray-400">Sedang mengambil data pengguna...</p>
        </div>
      ) : users.length === 0 ? (
        <div className="p-12 text-center">
          <div className="flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-700 mx-auto mb-6">
            <Icon name="fas fa-users" className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">Tidak ada pengguna</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto">
            Belum ada pengguna yang terdaftar. Mulai dengan menambahkan pengguna pertama.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                  Pengguna
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                  Dibuat
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {users.map((user, index) => (
                <tr key={user.id} className={`hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${index % 2 === 0 ? 'bg-white dark:bg-gray-800' : 'bg-gray-50/50 dark:bg-gray-750'}`}>
                  <td className="px-6 py-5">
                    {editingUser?.id === user.id ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={editUser.username}
                          onChange={(e) => {
                            console.log('📝 UserList: Username input changed', { value: e.target.value });
                            setEditUser(prev => ({ ...prev, username: e.target.value }));
                          }}
                          className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                          placeholder="Username"
                        />
                        <input
                          type="email"
                          value={editUser.email}
                          onChange={(e) => {
                            console.log('📝 UserList: Email input changed', { value: e.target.value });
                            setEditUser(prev => ({ ...prev, email: e.target.value }));
                          }}
                          className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                          placeholder="Email"
                        />
                      </div>
                    ) : (
                      <div className="flex items-center">
                        <div className="flex-shrink-0 w-10 h-10">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 flex items-center justify-center cursor-pointer" onClick={() => {
                            console.log('👤 UserList: User avatar clicked', { userId: user.id, username: user.username });
                            onUserClick?.(user.id);
                          }}>
                            <span className="text-white font-semibold text-sm">{user.username.charAt(0).toUpperCase()}</span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-semibold text-gray-900 dark:text-white cursor-pointer hover:text-purple-600 dark:hover:text-purple-400 transition-colors" onClick={() => {
                            console.log('👤 UserList: Username clicked', { userId: user.id, username: user.username });
                            onUserClick?.(user.id);
                          }}>
                            {user.username}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {user.email}
                          </div>
                        </div>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-5">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                      <Icon name={user.role === 'ADMIN' ? 'fas fa-crown' : 'fas fa-user'} className="w-3 h-3 mr-1" />
                      {formatRole(user.role)}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      user.isActive 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                        : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                    }`}>
                      <Icon name={user.isActive ? 'fas fa-check-circle' : 'fas fa-times-circle'} className="w-3 h-3 mr-1" />
                      {user.isActive ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <div className="text-sm text-gray-900 dark:text-white">
                      {formatDate(user.createdAt)}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {new Date(user.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    {editingUser?.id === user.id ? (
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => {
                            console.log('💾 UserList: Save button clicked');
                            saveEditUser();
                          }}
                          className="p-2 text-green-600 hover:text-green-800 hover:bg-green-100 dark:text-green-400 dark:hover:text-green-300 dark:hover:bg-green-900/20 rounded-lg transition-all duration-200"
                          title="Simpan perubahan"
                        >
                          <Icon name="fas fa-check" className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            console.log('❌ UserList: Cancel edit button clicked');
                            cancelEditUser();
                          }}
                          className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:bg-gray-700 rounded-lg transition-all duration-200"
                          title="Batal edit"
                        >
                          <Icon name="fas fa-times" className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => {
                            console.log('👁️ UserList: View detail button clicked', { userId: user.id, username: user.username });
                            onUserClick?.(user.id);
                          }}
                          className="p-2 text-purple-600 hover:text-purple-800 hover:bg-purple-100 dark:text-purple-400 dark:hover:text-purple-300 dark:hover:bg-purple-900/20 rounded-lg transition-all duration-200"
                          title="Lihat detail"
                        >
                          <Icon name="fas fa-eye" className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            console.log('✏️ UserList: Edit button clicked', { userId: user.id, username: user.username });
                            startEditUser(user);
                          }}
                          className="p-2 text-amber-600 hover:text-amber-800 hover:bg-amber-100 dark:text-amber-400 dark:hover:text-amber-300 dark:hover:bg-amber-900/20 rounded-lg transition-all duration-200"
                          title="Edit pengguna"
                        >
                          <Icon name="fas fa-edit" className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            console.log('🔄 UserList: Toggle status button clicked', { userId: user.id, username: user.username, currentStatus: user.isActive });
                            toggleUserStatus(user.id, user.username, user.isActive);
                          }}
                          className={`p-2 rounded-lg transition-all duration-200 ${
                            user.isActive 
                              ? 'text-orange-600 hover:text-orange-800 hover:bg-orange-100 dark:text-orange-400 dark:hover:text-orange-300 dark:hover:bg-orange-900/20'
                              : 'text-green-600 hover:text-green-800 hover:bg-green-100 dark:text-green-400 dark:hover:text-green-300 dark:hover:bg-green-900/20'
                          }`}
                          title={user.isActive ? 'Nonaktifkan pengguna' : 'Aktifkan pengguna'}
                        >
                          <Icon name={user.isActive ? "fas fa-user-slash" : "fas fa-user-check"} className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            console.log('🗑️ UserList: Delete button clicked', { userId: user.id, username: user.username });
                            deleteUser(user.id, user.username);
                          }}
                          className="p-2 text-red-600 hover:text-red-800 hover:bg-red-100 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-900/20 rounded-lg transition-all duration-200"
                          title="Hapus pengguna"
                        >
                          <Icon name="fas fa-trash" className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default UserList;