import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { LoginData, RegisterData, ChangePasswordData, UpdateProfileData, UserResponse, JWTPayload } from '../types/auth.types';

const prisma = new PrismaClient();

/**
 * Service untuk operasi authentication
 */
export class AuthService {
  private static readonly SALT_ROUNDS = 12;
  private static readonly JWT_EXPIRES_IN = '24h';

  /**
   * Mencari user berdasarkan username atau email
   */
  static async findUserByUsernameOrEmail(username: string) {
    return await prisma.user.findFirst({
      where: {
        OR: [
          { username: username },
          { email: username }
        ],
        isActive: true
      }
    });
  }

  /**
   * Mencari user berdasarkan ID
   */
  static async findUserById(userId: string) {
    return await prisma.user.findUnique({
      where: { id: userId },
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
  }

  /**
   * Verifikasi password
   */
  static async verifyPassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  /**
   * Hash password
   */
  static async hashPassword(password: string): Promise<string> {
    return await bcrypt.hash(password, this.SALT_ROUNDS);
  }

  /**
   * Generate JWT token
   */
  static generateToken(payload: JWTPayload): string {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error('JWT_SECRET not configured');
    }

    return jwt.sign(payload, jwtSecret, { expiresIn: this.JWT_EXPIRES_IN });
  }

  /**
   * Login user
   */
  static async login(loginData: LoginData) {
    const { username, password } = loginData;

    // Cari user
    const user = await this.findUserByUsernameOrEmail(username);
    if (!user) {
      throw new Error('Username atau password salah');
    }

    // Verifikasi password
    const isPasswordValid = await this.verifyPassword(password, user.password);
    if (!isPasswordValid) {
      throw new Error('Username atau password salah');
    }

    // Generate token
    const token = this.generateToken({
      userId: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    });

    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    };
  }

  /**
   * Refresh token
   */
  static async refreshToken(userId: string) {
    const user = await this.findUserById(userId);
    if (!user || !user.isActive) {
      throw new Error('User tidak aktif');
    }

    const token = this.generateToken({
      userId: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    });

    return { token, user };
  }

  /**
   * Update password user
   */
  static async changePassword(userId: string, changePasswordData: ChangePasswordData) {
    const { currentPassword, newPassword } = changePasswordData;

    // Ambil user dari database
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      throw new Error('User tidak ditemukan');
    }

    // Verifikasi password saat ini
    const isCurrentPasswordValid = await this.verifyPassword(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      throw new Error('Password saat ini salah');
    }

    // Hash password baru
    const hashedNewPassword = await this.hashPassword(newPassword);

    // Update password
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedNewPassword }
    });
  }

  /**
   * Update profil user
   */
  static async updateProfile(userId: string, updateData: UpdateProfileData): Promise<UserResponse> {
    const { username, email } = updateData;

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

    // Update profil user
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
}