import { PrismaClient } from '@prisma/client';
import { RegisterData, UpdateProfileData, UserResponse } from '../types/auth.types';
import { AuthService } from './auth.service';

const prisma = new PrismaClient();

/**
 * Service untuk operasi user management (admin only)
 */
export class UserService {
  /**
   * Mendapatkan semua user
   */
  static async getAllUsers(): Promise<UserResponse[]> {
    return await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  /**
   * Membuat user baru
   */
  static async createUser(registerData: RegisterData): Promise<UserResponse> {
    const { username, email, password, role } = registerData;

    // Cek apakah username atau email sudah ada
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { username: username },
          { email: email }
        ]
      }
    });

    if (existingUser) {
      throw new Error('Username atau email sudah digunakan');
    }

    // Hash password
    const hashedPassword = await AuthService.hashPassword(password);

    // Buat user baru
    const newUser = await prisma.user.create({
      data: {
        username,
        email,
        password: hashedPassword,
        role
      },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true
      }
    });

    return newUser;
  }

  /**
   * Update user berdasarkan ID
   */
  static async updateUser(userId: string, updateData: UpdateProfileData): Promise<UserResponse> {
    const { username, email } = updateData;

    // Cek apakah user yang akan diupdate ada
    const existingUser = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!existingUser) {
      throw new Error('User tidak ditemukan');
    }

    // Cek apakah username sudah digunakan user lain
    const existingUsername = await prisma.user.findFirst({
      where: {
        username: username,
        NOT: { id: userId }
      }
    });

    if (existingUsername) {
      throw new Error('Username sudah digunakan');
    }

    // Cek apakah email sudah digunakan user lain
    const existingEmail = await prisma.user.findFirst({
      where: {
        email: email,
        NOT: { id: userId }
      }
    });

    if (existingEmail) {
      throw new Error('Email sudah digunakan');
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        username,
        email,
        updatedAt: new Date()
      },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true
      }
    });

    return updatedUser;
  }

  /**
   * Hapus user berdasarkan ID
   */
  static async deleteUser(userId: string, currentUserId: string): Promise<void> {
    // Cek apakah user yang akan dihapus ada
    const existingUser = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!existingUser) {
      throw new Error('User tidak ditemukan');
    }

    // Tidak boleh menghapus diri sendiri
    if (userId === currentUserId) {
      throw new Error('Tidak dapat menghapus akun sendiri');
    }

    // Hapus user
    await prisma.user.delete({
      where: { id: userId }
    });
  }

  /**
   * Toggle status aktif user
   */
  static async toggleUserStatus(userId: string, currentUserId: string): Promise<UserResponse> {
    // Cek apakah user yang akan diubah statusnya ada
    const existingUser = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!existingUser) {
      throw new Error('User tidak ditemukan');
    }

    // Tidak boleh mengubah status diri sendiri
    if (userId === currentUserId) {
      throw new Error('Tidak dapat mengubah status akun sendiri');
    }

    // Toggle status
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        isActive: !existingUser.isActive,
        updatedAt: new Date()
      },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true
      }
    });

    return updatedUser;
  }

  /**
   * Validasi apakah user adalah admin
   */
  static validateAdminRole(userRole: string): void {
    if (userRole !== 'ADMIN') {
      throw new Error('Hanya admin yang dapat melakukan operasi ini');
    }
  }
}