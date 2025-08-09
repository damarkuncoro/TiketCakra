import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Icon } from '../Icon';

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
}

interface EditUserData {
  username: string;
  email: string;
}

/**
 * Komponen untuk menampilkan daftar pengguna dengan fitur edit, delete, dan toggle status
 */
const UserList: React.FC<UserListProps> = ({ users, loading, onRefresh }) => {
  const { authState } = useAuth();
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editUser, setEditUser] = useState<EditUserData>({ username: '', email: '' });
  const [error, setError] = useState<string | null>(null);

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
    setEditingUser(null);
    setEditUser({ username: '', email: '' });
    setError(null);
  };

  /**
   * Menyimpan perubahan pengguna
   */
  const saveEditUser = async () => {
    if (!editingUser) return;
    
    // Validasi token sebelum mengirim request
    if (!authState.token) {
      setError('Token autentikasi tidak ditemukan. Silakan login ulang.');
      return;
    }
    
    try {
      setError(null);
      
      const response = await fetch(`http://localhost:3001/api/auth/users/${editingUser.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${authState.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(editUser)
      });

      if (!response.ok) {
        const errorData = await response.json();
        
        // Handle specific error cases
        if (response.status === 401) {
          setError('Sesi Anda telah berakhir. Silakan login ulang.');
        } else if (response.status === 403) {
          setError('Anda tidak memiliki izin untuk melakukan tindakan ini.');
        } else {
          setError(errorData.error || `Gagal memperbarui pengguna (${response.status})`);
        }
        return;
      }

      onRefresh();
      setEditingUser(null);
      setEditUser({ username: '', email: '' });
      
      alert('Pengguna berhasil diperbarui!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    }
  };

  /**
   * Menghapus pengguna
   */
  const deleteUser = async (userId: string, username: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus pengguna "${username}"?`)) {
      return;
    }
    
    // Validasi token sebelum mengirim request
    if (!authState.token) {
      setError('Token autentikasi tidak ditemukan. Silakan login ulang.');
      return;
    }
    
    try {
      setError(null);
      
      const response = await fetch(`http://localhost:3001/api/auth/users/${userId}`, {
        method: 'DELETE',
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
          setError('Anda tidak memiliki izin untuk melakukan tindakan ini.');
        } else {
          setError(errorData.error || `Gagal menghapus pengguna (${response.status})`);
        }
        return;
      }

      onRefresh();
      alert('Pengguna berhasil dihapus!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    }
  };

  /**
   * Toggle status aktif pengguna
   */
  const toggleUserStatus = async (userId: string, username: string, isActive: boolean) => {
    const action = isActive ? 'nonaktifkan' : 'aktifkan';
    if (!confirm(`Apakah Anda yakin ingin ${action} pengguna "${username}"?`)) {
      return;
    }
    
    // Validasi token sebelum mengirim request
    if (!authState.token) {
      setError('Token autentikasi tidak ditemukan. Silakan login ulang.');
      return;
    }
    
    try {
      setError(null);
      
      const response = await fetch(`http://localhost:3001/api/auth/users/${userId}/toggle-status`, {
        method: 'PUT',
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
          setError('Anda tidak memiliki izin untuk melakukan tindakan ini.');
        } else {
          setError(errorData.error || `Gagal mengubah status pengguna (${response.status})`);
        }
        return;
      }

      onRefresh();
      alert(`Pengguna berhasil di${action}!`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="p-6">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Daftar Pengguna
        </h3>
        
        {/* Error Message */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}
        
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <Icon name="fas fa-spinner fa-spin" className="w-8 h-8 text-blue-600 mb-2" />
              <p className="text-gray-600 dark:text-gray-400">Memuat data pengguna...</p>
            </div>
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-8">
            <Icon name="fas fa-users" className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">Belum ada pengguna terdaftar</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Pengguna
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Dibuat
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap">
                      {editingUser?.id === user.id ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={editUser.username}
                            onChange={(e) => setEditUser(prev => ({ ...prev, username: e.target.value }))}
                            className="w-full px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                          />
                          <input
                            type="email"
                            value={editUser.email}
                            onChange={(e) => setEditUser(prev => ({ ...prev, email: e.target.value }))}
                            className="w-full px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                          />
                        </div>
                      ) : (
                        <div>
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {user.username}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {user.email}
                          </div>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRoleColor(user.role)}`}>
                        {formatRole(user.role)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        user.isActive 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                      }`}>
                        {user.isActive ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      {editingUser?.id === user.id ? (
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={saveEditUser}
                            className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                          >
                            <Icon name="fas fa-check" className="w-4 h-4" />
                          </button>
                          <button
                            onClick={cancelEditUser}
                            className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-300"
                          >
                            <Icon name="fas fa-times" className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => startEditUser(user)}
                            className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                            title="Edit pengguna"
                          >
                            <Icon name="fas fa-edit" className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => toggleUserStatus(user.id, user.username, user.isActive)}
                            className={`${user.isActive ? 'text-orange-600 hover:text-orange-900 dark:text-orange-400 dark:hover:text-orange-300' : 'text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300'}`}
                            title={user.isActive ? 'Nonaktifkan pengguna' : 'Aktifkan pengguna'}
                          >
                            <Icon name={user.isActive ? "fas fa-user-slash" : "fas fa-user-check"} className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteUser(user.id, user.username)}
                            className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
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
    </div>
  );
};

export default UserList;