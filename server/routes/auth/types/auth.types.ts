import { User } from '@prisma/client';

/**
 * Interface untuk data login
 */
export interface LoginData {
  username: string;
  password: string;
}

/**
 * Interface untuk data registrasi
 */
export interface RegisterData {
  username: string;
  email: string;
  password: string;
  role: 'ADMIN' | 'OPERATOR';
}

/**
 * Interface untuk update password
 */
export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

/**
 * Interface untuk update profil
 */
export interface UpdateProfileData {
  username: string;
  email: string;
}

/**
 * Interface untuk response user (tanpa password)
 */
export interface UserResponse {
  id: string;
  username: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt?: Date;
}

/**
 * Interface untuk JWT payload
 */
export interface JWTPayload {
  userId: string;
  username: string;
  email: string;
  role: string;
}

/**
 * Interface untuk response login
 */
export interface LoginResponse {
  message: string;
  token: string;
  user: UserResponse;
}

/**
 * Interface untuk response refresh token
 */
export interface RefreshTokenResponse {
  message: string;
  token: string;
  user: UserResponse;
}

/**
 * Interface untuk response umum
 */
export interface ApiResponse<T = any> {
  message: string;
  data?: T;
  error?: string;
  details?: any;
}