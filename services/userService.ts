import { User } from '../types';

/**
 * Interface untuk update user data
 * Sesuai dengan UpdateProfileData dari backend
 * Backend hanya menerima username dan email untuk update
 */
export interface UpdateUserData {
  username: string;
  email: string;
}

/**
 * Interface untuk create user data
 */
export interface CreateUserData {
  username: string;
  email: string;
  password: string;
  fullName: string;
  role: 'ADMIN' | 'OPERATOR';
}

/**
 * Service untuk mengelola operasi CRUD user
 */
export class UserService {
  private static baseUrl = 'http://localhost:3001/api/auth/users';

  /**
   * Mendapatkan semua users
   */
  static async getAllUsers(): Promise<User[]> {
    console.log('🔍 UserService: Memulai proses getAllUsers');
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(this.baseUrl, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }

      const data = await response.json();
      console.log('✅ UserService: Berhasil mendapatkan', data.length, 'user');
      return data;
    } catch (error) {
      console.error('❌ UserService: Error saat getAllUsers:', error);
      throw error;
    }
  }

  /**
   * Mendapatkan user berdasarkan ID
   */
  static async getUserById(id: string): Promise<User> {
    console.log('🔍 UserService: Memulai proses getUserById untuk ID:', id);
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${this.baseUrl}/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch user');
      }

      const data = await response.json();
      console.log('✅ UserService: Berhasil mendapatkan user:', data.fullName);
      return data;
    } catch (error) {
      console.error('❌ UserService: Error saat getUserById:', error);
      throw error;
    }
  }

  /**
   * Membuat user baru
   */
  static async createUser(data: CreateUserData): Promise<User> {
    console.log('🔍 UserService: Memulai proses createUser untuk:', data.fullName);
    console.log('📝 UserService: Data user baru:', { 
      username: data.username, 
      fullName: data.fullName, 
      email: data.email, 
      role: data.role 
    });
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create user');
      }

      const result = await response.json();
      console.log('✅ UserService: Berhasil membuat user baru dengan ID:', result.id);
      return result;
    } catch (error) {
      console.error('❌ UserService: Error saat createUser:', error);
      throw error;
    }
  }

  /**
   * Update user
   */
  static async updateUser(id: string, data: UpdateUserData): Promise<User> {
    console.log('🔍 UserService: Memulai proses updateUser untuk ID:', id);
    console.log('📝 UserService: Data update user lengkap:', data);
    
    try {
      console.log('🔑 UserService: Mengambil auth token dari localStorage');
      const token = localStorage.getItem('authToken');
      
      if (!token) {
        console.log('❌ UserService: Auth token tidak ditemukan');
        throw new Error('Auth token tidak ditemukan');
      }
      
      // Payload sesuai dengan interface UpdateUserData
      const updatePayload = {
        username: data.username,
        email: data.email
      };
      
      console.log('🌐 UserService: Menyiapkan HTTP PUT request ke:', `${this.baseUrl}/${id}`);
      console.log('📤 UserService: Request body:', JSON.stringify(updatePayload, null, 2));
      
      const response = await fetch(`${this.baseUrl}/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatePayload),
      });
      
      console.log('📥 UserService: Mendapat response dengan status:', response.status, response.statusText);

      if (!response.ok) {
        console.log('❌ UserService: Response tidak OK, parsing error message');
        const error = await response.json();
        console.log('❌ UserService: Error dari server:', error);
        throw new Error(error.error || 'Failed to update user');
      }
      
      console.log('✅ UserService: Response OK, parsing result');
      const result = await response.json();
      console.log('✅ UserService: Berhasil update user:', {
        id: result.id,
        fullName: result.fullName,
        username: result.username,
        updatedAt: result.updatedAt
      });
      
      return result;
    } catch (error) {
      console.error('❌ UserService: Error saat updateUser:', error);
      console.log('❌ UserService: Error type:', typeof error);
      console.log('❌ UserService: Error message:', error instanceof Error ? error.message : 'Unknown error');
      throw error;
    }
  }

  /**
   * Hapus user
   */
  static async deleteUser(id: string): Promise<void> {
    console.log('🔍 UserService: Memulai proses deleteUser untuk ID:', id);
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${this.baseUrl}/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete user');
      }

      console.log('✅ UserService: Berhasil menghapus user dengan ID:', id);
    } catch (error) {
      console.error('❌ UserService: Error saat deleteUser:', error);
      throw error;
    }
  }

  /**
   * Toggle status aktif user
   */
  static async toggleUserStatus(id: string): Promise<User> {
    console.log('🔍 UserService: Memulai proses toggleUserStatus untuk ID:', id);
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${this.baseUrl}/${id}/toggle-status`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to toggle user status');
      }

      const result = await response.json();
      console.log('✅ UserService: Berhasil toggle status user:', {
        id: result.id,
        fullName: result.fullName,
        isActive: result.isActive
      });
      return result;
    } catch (error) {
      console.error('❌ UserService: Error saat toggleUserStatus:', error);
      throw error;
    }
  }
}