import { z } from 'zod';

/**
 * Schema validasi untuk login
 */
export const loginSchema = z.object({
  username: z.string().min(1, 'Username wajib diisi'),
  password: z.string().min(1, 'Password wajib diisi')
});

/**
 * Schema validasi untuk registrasi user
 */
export const registerSchema = z.object({
  username: z.string().min(3, 'Username minimal 3 karakter'),
  email: z.string().email('Format email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
  role: z.enum(['ADMIN', 'OPERATOR']).default('OPERATOR')
});

/**
 * Schema validasi untuk update password
 */
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Password saat ini wajib diisi'),
  newPassword: z.string().min(6, 'Password baru minimal 6 karakter')
});

/**
 * Schema validasi untuk update profil
 */
export const updateProfileSchema = z.object({
  username: z.string().min(3, 'Username minimal 3 karakter'),
  email: z.string().email('Format email tidak valid')
});

/**
 * Schema validasi untuk parameter user ID
 */
export const userIdParamSchema = z.object({
  id: z.string().min(1, 'ID wajib diisi').regex(/^c[a-z0-9]{24}$/, 'Format ID tidak valid')
});

/**
 * Type inference dari schema
 */
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type UserIdParam = z.infer<typeof userIdParamSchema>;