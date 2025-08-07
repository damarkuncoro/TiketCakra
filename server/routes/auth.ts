import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

/**
 * Schema validasi untuk login
 */
const loginSchema = z.object({
  username: z.string().min(1, 'Username wajib diisi'),
  password: z.string().min(1, 'Password wajib diisi')
});

/**
 * Schema validasi untuk registrasi user
 */
const registerSchema = z.object({
  username: z.string().min(3, 'Username minimal 3 karakter'),
  email: z.string().email('Format email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
  role: z.enum(['ADMIN', 'OPERATOR']).default('OPERATOR')
});

/**
 * Schema validasi untuk update password
 */
const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Password saat ini wajib diisi'),
  newPassword: z.string().min(6, 'Password baru minimal 6 karakter')
});

/**
 * Schema validasi untuk update profil
 */
const updateProfileSchema = z.object({
  username: z.string().min(3, 'Username minimal 3 karakter'),
  email: z.string().email('Format email tidak valid')
});

/**
 * POST /api/auth/login - Login user
 */
router.post('/login', async (req, res) => {
  try {
    const validatedData = loginSchema.parse(req.body);
    const { username, password } = validatedData;

    // Cari user berdasarkan username atau email
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { username: username },
          { email: username }
        ],
        isActive: true
      }
    });

    if (!user) {
      return res.status(401).json({ error: 'Username atau password salah' });
    }

    // Verifikasi password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Username atau password salah' });
    }

    // Generate JWT token
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      console.error('JWT_SECRET not configured');
      return res.status(500).json({ error: 'Server configuration error' });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      },
      jwtSecret,
      { expiresIn: '24h' }
    );

    // Return user info dan token
    res.json({
      message: 'Login berhasil',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Error during login:', error);
    res.status(500).json({ error: 'Login gagal' });
  }
});

/**
 * POST /api/auth/register - Register user baru (hanya admin)
 */
router.post('/register', authenticateToken, async (req: AuthenticatedRequest, res) => {
  try {
    // Hanya admin yang bisa register user baru
    if (req.user?.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Hanya admin yang dapat mendaftarkan user baru' });
    }

    const validatedData = registerSchema.parse(req.body);
    const { username, email, password, role } = validatedData;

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
      return res.status(400).json({ error: 'Username atau email sudah digunakan' });
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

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
        createdAt: true
      }
    });

    res.status(201).json({
      message: 'User berhasil didaftarkan',
      user: newUser
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Error during registration:', error);
    res.status(500).json({ error: 'Registrasi gagal' });
  }
});

/**
 * POST /api/auth/logout - Logout user
 * Note: Dengan JWT, logout sebenarnya dilakukan di client side dengan menghapus token
 * Endpoint ini untuk konsistensi API dan bisa digunakan untuk blacklist token di masa depan
 */
router.post('/logout', authenticateToken, async (req: AuthenticatedRequest, res) => {
  try {
    // Untuk implementasi sederhana, kita hanya return success
    // Di masa depan bisa ditambahkan token blacklist
    res.json({ message: 'Logout berhasil' });
  } catch (error) {
    console.error('Error during logout:', error);
    res.status(500).json({ error: 'Logout gagal' });
  }
});

/**
 * GET /api/auth/me - Get current user info
 */
router.get('/me', authenticateToken, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User tidak ditemukan' });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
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

    if (!user) {
      return res.status(404).json({ error: 'User tidak ditemukan' });
    }

    res.json({ user });
  } catch (error) {
    console.error('Error getting user info:', error);
    res.status(500).json({ error: 'Gagal mengambil informasi user' });
  }
});

/**
 * PUT /api/auth/profile - Update profil user
 */
router.put('/profile', authenticateToken, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User tidak ditemukan' });
    }

    const validatedData = updateProfileSchema.parse(req.body);
    const { username, email } = validatedData;

    // Cek apakah username sudah digunakan user lain
    const existingUsername = await prisma.user.findFirst({
      where: {
        username: username,
        NOT: { id: req.user.userId }
      }
    });

    if (existingUsername) {
      return res.status(400).json({ error: 'Username sudah digunakan' });
    }

    // Cek apakah email sudah digunakan user lain
    const existingEmail = await prisma.user.findFirst({
      where: {
        email: email,
        NOT: { id: req.user.userId }
      }
    });

    if (existingEmail) {
      return res.status(400).json({ error: 'Email sudah digunakan' });
    }

    // Update profil user
    const updatedUser = await prisma.user.update({
      where: { id: req.user.userId },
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

    res.json({
      message: 'Profil berhasil diperbarui',
      user: updatedUser
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Error updating profile:', error);
    res.status(500).json({ error: 'Gagal memperbarui profil' });
  }
});

/**
 * PUT /api/auth/change-password - Ubah password
 */
router.put('/change-password', authenticateToken, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User tidak ditemukan' });
    }

    const validatedData = changePasswordSchema.parse(req.body);
    const { currentPassword, newPassword } = validatedData;

    // Ambil user dari database
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId }
    });

    if (!user) {
      return res.status(404).json({ error: 'User tidak ditemukan' });
    }

    // Verifikasi password saat ini
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({ error: 'Password saat ini salah' });
    }

    // Hash password baru
    const saltRounds = 12;
    const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update password
    await prisma.user.update({
      where: { id: req.user.userId },
      data: { password: hashedNewPassword }
    });

    res.json({ message: 'Password berhasil diubah' });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Error changing password:', error);
    res.status(500).json({ error: 'Gagal mengubah password' });
  }
});

/**
 * GET /api/auth/users - Get all users (admin only)
 */
router.get('/users', authenticateToken, async (req: AuthenticatedRequest, res) => {
  try {
    if (req.user?.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Hanya admin yang dapat melihat daftar user' });
    }

    const users = await prisma.user.findMany({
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

    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Gagal mengambil daftar user' });
  }
});

/**
 * PUT /api/auth/users/:id - Update user (admin only)
 */
router.put('/users/:id', authenticateToken, async (req: AuthenticatedRequest, res) => {
  try {
    if (req.user?.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Hanya admin yang dapat mengubah data user' });
    }

    const userId = req.params.id;
    const validatedData = updateProfileSchema.parse(req.body);
    const { username, email } = validatedData;

    // Cek apakah user yang akan diupdate ada
    const existingUser = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!existingUser) {
      return res.status(404).json({ error: 'User tidak ditemukan' });
    }

    // Cek apakah username sudah digunakan user lain
    const existingUsername = await prisma.user.findFirst({
      where: {
        username: username,
        NOT: { id: userId }
      }
    });

    if (existingUsername) {
      return res.status(400).json({ error: 'Username sudah digunakan' });
    }

    // Cek apakah email sudah digunakan user lain
    const existingEmail = await prisma.user.findFirst({
      where: {
        email: email,
        NOT: { id: userId }
      }
    });

    if (existingEmail) {
      return res.status(400).json({ error: 'Email sudah digunakan' });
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

    res.json({
      message: 'User berhasil diperbarui',
      user: updatedUser
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Error updating user:', error);
    res.status(500).json({ error: 'Gagal memperbarui user' });
  }
});

/**
 * DELETE /api/auth/users/:id - Delete user (admin only)
 */
router.delete('/users/:id', authenticateToken, async (req: AuthenticatedRequest, res) => {
  try {
    if (req.user?.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Hanya admin yang dapat menghapus user' });
    }

    const userId = req.params.id;

    // Cek apakah user yang akan dihapus ada
    const existingUser = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!existingUser) {
      return res.status(404).json({ error: 'User tidak ditemukan' });
    }

    // Tidak boleh menghapus diri sendiri
    if (userId === req.user?.userId) {
      return res.status(400).json({ error: 'Tidak dapat menghapus akun sendiri' });
    }

    // Hapus user
    await prisma.user.delete({
      where: { id: userId }
    });

    res.json({ message: 'User berhasil dihapus' });

  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Gagal menghapus user' });
  }
});

/**
 * PUT /api/auth/users/:id/toggle-status - Toggle user active status (admin only)
 */
router.put('/users/:id/toggle-status', authenticateToken, async (req: AuthenticatedRequest, res) => {
  try {
    if (req.user?.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Hanya admin yang dapat mengubah status user' });
    }

    const userId = req.params.id;

    // Cek apakah user yang akan diubah statusnya ada
    const existingUser = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!existingUser) {
      return res.status(404).json({ error: 'User tidak ditemukan' });
    }

    // Tidak boleh mengubah status diri sendiri
    if (userId === req.user?.userId) {
      return res.status(400).json({ error: 'Tidak dapat mengubah status akun sendiri' });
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

    res.json({
      message: `User berhasil ${updatedUser.isActive ? 'diaktifkan' : 'dinonaktifkan'}`,
      user: updatedUser
    });

  } catch (error) {
    console.error('Error toggling user status:', error);
    res.status(500).json({ error: 'Gagal mengubah status user' });
  }
});

export { router as authRoutes };