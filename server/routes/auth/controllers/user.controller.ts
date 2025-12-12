import { Request, Response } from 'express';
import { z } from 'zod';
import { UserService } from '../services/user.service';
import { AuthenticatedRequest } from '../../../middleware/auth';
import {
  registerSchema,
  updateProfileSchema,
  userIdParamSchema,
  RegisterInput,
  UpdateProfileInput,
  UserIdParam
} from '../validators/auth.validators';
import { RegisterData, UpdateProfileData } from '../types/auth.types';

/**
 * Controller untuk operasi user management (admin only)
 */
export class UserController {
  /**
   * POST /api/auth/register - Register user baru (hanya admin)
   */
  static async createUser(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      // Validasi role admin
      if (!req.user || req.user.role !== 'ADMIN') {
        res.status(403).json({ error: 'Hanya admin yang dapat mendaftarkan user baru' });
        return;
      }

      const validatedData: RegisterInput = registerSchema.parse(req.body);
      const registerData: RegisterData = {
        username: validatedData.username,
        email: validatedData.email,
        password: validatedData.password,
        role: validatedData.role
      };
      const newUser = await UserService.createUser(registerData);

      res.status(201).json({
        message: 'User berhasil didaftarkan',
        user: newUser
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: 'Validation error', details: error.errors });
        return;
      }
      
      if (error instanceof Error) {
        if (error.message === 'Username atau email sudah digunakan') {
          res.status(400).json({ error: error.message });
          return;
        }
      }
      
      console.error('Error during registration:', error);
      res.status(500).json({ error: 'Registrasi gagal' });
    }
  }

  /**
   * GET /api/auth/users - Get all users (admin only)
   */
  static async getAllUsers(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      // Validasi role admin
      if (!req.user || req.user.role !== 'ADMIN') {
        res.status(403).json({ error: 'Hanya admin yang dapat melihat daftar user' });
        return;
      }

      const users = await UserService.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error('Error fetching users:', error);
      res.status(500).json({ error: 'Gagal mengambil daftar user' });
    }
  }

  /**
   * PUT /api/auth/users/:id - Update user (admin only)
   */
  static async updateUser(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      console.log('🔄 UserController.updateUser: Request received');
      console.log('📝 Request params:', req.params);
      console.log('📝 Request body:', req.body);
      console.log('📝 Request user:', req.user);
      
      // Validasi role admin
      if (!req.user || req.user.role !== 'ADMIN') {
        console.log('❌ UserController.updateUser: Access denied - not admin');
        res.status(403).json({ error: 'Hanya admin yang dapat mengubah data user' });
        return;
      }

      console.log('✅ UserController.updateUser: Admin access validated');
      
      const { id: userId } = userIdParamSchema.parse(req.params) as UserIdParam;
      console.log('✅ UserController.updateUser: User ID validated:', userId);
      
      const validatedData: UpdateProfileInput = updateProfileSchema.parse(req.body);
      console.log('✅ UserController.updateUser: Request body validated:', validatedData);
      
      const updateData: UpdateProfileData = {
        username: validatedData.username,
        email: validatedData.email
      };
      console.log('✅ UserController.updateUser: Update data prepared:', updateData);
      
      const updatedUser = await UserService.updateUser(userId, updateData);
      console.log('✅ UserController.updateUser: User updated successfully');

      res.json({
        message: 'User berhasil diperbarui',
        user: updatedUser
      });
    } catch (error) {
      console.log('❌ UserController.updateUser: Error occurred:', error);
      
      if (error instanceof z.ZodError) {
        console.log('❌ UserController.updateUser: Zod validation error:', error.errors);
        res.status(400).json({ error: 'Validation error', details: error.errors });
        return;
      }
      
      if (error instanceof Error) {
        console.log('❌ UserController.updateUser: Error message:', error.message);
        if (error.message === 'User tidak ditemukan') {
          res.status(404).json({ error: error.message });
          return;
        }
        if (error.message === 'Username sudah digunakan' || error.message === 'Email sudah digunakan') {
          res.status(400).json({ error: error.message });
          return;
        }
      }
      
      console.error('❌ UserController.updateUser: Unexpected error:', error);
      res.status(500).json({ error: 'Gagal memperbarui user' });
    }
  }

  /**
   * DELETE /api/auth/users/:id - Delete user (admin only)
   */
  static async deleteUser(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      // Validasi role admin
      if (!req.user || req.user.role !== 'ADMIN') {
        res.status(403).json({ error: 'Hanya admin yang dapat menghapus user' });
        return;
      }

      const { id: userId } = userIdParamSchema.parse(req.params) as UserIdParam;
      await UserService.deleteUser(userId, req.user.userId);

      res.json({ message: 'User berhasil dihapus' });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: 'Validation error', details: error.errors });
        return;
      }
      
      if (error instanceof Error) {
        if (error.message === 'User tidak ditemukan') {
          res.status(404).json({ error: error.message });
          return;
        }
        if (error.message === 'Tidak dapat menghapus akun sendiri') {
          res.status(400).json({ error: error.message });
          return;
        }
      }
      
      console.error('Error deleting user:', error);
      res.status(500).json({ error: 'Gagal menghapus user' });
    }
  }

  /**
   * PUT /api/auth/users/:id/toggle-status - Toggle user active status (admin only)
   */
  static async toggleUserStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      // Validasi role admin
      if (!req.user || req.user.role !== 'ADMIN') {
        res.status(403).json({ error: 'Hanya admin yang dapat mengubah status user' });
        return;
      }

      const { id: userId } = userIdParamSchema.parse(req.params) as UserIdParam;
      const updatedUser = await UserService.toggleUserStatus(userId, req.user.userId);

      res.json({
        message: `User berhasil ${updatedUser.isActive ? 'diaktifkan' : 'dinonaktifkan'}`,
        user: updatedUser
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: 'Validation error', details: error.errors });
        return;
      }
      
      if (error instanceof Error) {
        if (error.message === 'User tidak ditemukan') {
          res.status(404).json({ error: error.message });
          return;
        }
        if (error.message === 'Tidak dapat mengubah status akun sendiri') {
          res.status(400).json({ error: error.message });
          return;
        }
      }
      
      console.error('Error toggling user status:', error);
      res.status(500).json({ error: 'Gagal mengubah status user' });
    }
  }
}