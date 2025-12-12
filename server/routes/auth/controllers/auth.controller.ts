import { Request, Response } from 'express';
import { z } from 'zod';
import { AuthService } from '../services/auth.service';
import { AuthenticatedRequest } from '../../../middleware/auth';
import {
  loginSchema,
  changePasswordSchema,
  updateProfileSchema,
  LoginInput,
  ChangePasswordInput,
  UpdateProfileInput
} from '../validators/auth.validators';

/**
 * Controller untuk operasi authentication
 */
export class AuthController {
  /**
   * POST /api/auth/login - Login user
   */
  static async login(req: Request, res: Response): Promise<void> {
    try {
      const validatedData = loginSchema.parse(req.body) as LoginInput;
      const result = await AuthService.login(validatedData as { username: string; password: string });

      res.json({
        message: 'Login berhasil',
        token: result.token,
        user: result.user
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: 'Validation error', details: error.errors });
        return;
      }
      
      if (error instanceof Error) {
        if (error.message === 'Username atau password salah') {
          res.status(401).json({ error: error.message });
          return;
        }
        if (error.message === 'JWT_SECRET not configured') {
          console.error('JWT_SECRET not configured');
          res.status(500).json({ error: 'Server configuration error' });
          return;
        }
      }
      
      console.error('Error during login:', error);
      res.status(500).json({ error: 'Login gagal' });
    }
  }

  /**
   * POST /api/auth/logout - Logout user
   */
  static async logout(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      // Untuk implementasi sederhana, kita hanya return success
      // Di masa depan bisa ditambahkan token blacklist
      res.json({ message: 'Logout berhasil' });
    } catch (error) {
      console.error('Error during logout:', error);
      res.status(500).json({ error: 'Logout gagal' });
    }
  }

  /**
   * POST /api/auth/refresh - Refresh token
   */
  static async refreshToken(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'User tidak ditemukan' });
        return;
      }

      const result = await AuthService.refreshToken(req.user.userId);

      res.json({
        message: 'Token berhasil diperbarui',
        token: result.token,
        user: result.user
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'User tidak aktif') {
          res.status(401).json({ error: error.message });
          return;
        }
        if (error.message === 'JWT_SECRET not configured') {
          console.error('JWT_SECRET not configured');
          res.status(500).json({ error: 'Server configuration error' });
          return;
        }
      }
      
      console.error('Error during token refresh:', error);
      res.status(500).json({ error: 'Refresh token gagal' });
    }
  }

  /**
   * GET /api/auth/me - Get current user info
   */
  static async getCurrentUser(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'User tidak ditemukan' });
        return;
      }

      const user = await AuthService.findUserById(req.user.userId);
      if (!user) {
        res.status(404).json({ error: 'User tidak ditemukan' });
        return;
      }

      res.json({ user });
    } catch (error) {
      console.error('Error getting user info:', error);
      res.status(500).json({ error: 'Gagal mengambil informasi user' });
    }
  }

  /**
   * PUT /api/auth/profile - Update profil user
   */
  static async updateProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'User tidak ditemukan' });
        return;
      }

      const validatedData = updateProfileSchema.parse(req.body) as UpdateProfileInput;
      const updatedUser = await AuthService.updateProfile(req.user.userId, {
        username: validatedData.username || '',
        email: validatedData.email || ''
      });

      res.json({
        message: 'Profil berhasil diperbarui',
        user: updatedUser
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: 'Validation error', details: error.errors });
        return;
      }
      
      if (error instanceof Error) {
        if (error.message === 'Username sudah digunakan' || error.message === 'Email sudah digunakan') {
          res.status(400).json({ error: error.message });
          return;
        }
      }
      
      console.error('Error updating profile:', error);
      res.status(500).json({ error: 'Gagal memperbarui profil' });
    }
  }

  /**
   * PUT /api/auth/change-password - Ubah password
   */
  static async changePassword(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'User tidak ditemukan' });
        return;
      }

      const validatedData = changePasswordSchema.parse(req.body) as ChangePasswordInput;
      await AuthService.changePassword(req.user.userId, {
        currentPassword: validatedData.currentPassword,
        newPassword: validatedData.newPassword
      });

      res.json({ message: 'Password berhasil diubah' });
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
        if (error.message === 'Password saat ini salah') {
          res.status(400).json({ error: error.message });
          return;
        }
      }
      
      console.error('Error changing password:', error);
      res.status(500).json({ error: 'Gagal mengubah password' });
    }
  }

  /**
   * POST /api/auth/refresh-test - Test refresh endpoint tanpa middleware
   */
  static async refreshTest(req: Request, res: Response): Promise<void> {
    try {
      res.json({
        message: 'Refresh test endpoint works!',
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error in refresh test:', error);
      res.status(500).json({ error: 'Test gagal' });
    }
  }

  /**
   * POST /api/auth/refresh-simple - Simple refresh endpoint untuk testing
   */
  static async refreshSimple(req: Request, res: Response): Promise<void> {
    console.log('🔄 Simple refresh endpoint called');
    res.json({ message: 'Simple refresh works!', timestamp: new Date().toISOString() });
  }
}