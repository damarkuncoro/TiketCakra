import { PrismaClient } from '@prisma/client';

/**
 * Instance global Prisma Client untuk aplikasi
 */
const globalForPrisma = globalThis as unknown as {
  prisma: any | undefined;
};

/**
 * Membuat atau menggunakan instance Prisma Client yang sudah ada
 */
export const prisma = globalForPrisma.prisma ?? new PrismaClient();

/**
 * Simpan instance Prisma di global scope untuk development
 * Mencegah pembuatan multiple instance saat hot reload
 */
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

/**
 * Fungsi untuk menghubungkan ke database
 */
export async function connectDatabase() {
  try {
    await prisma.$connect();
    console.log('✅ Database connected successfully');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    throw error;
  }
}

/**
 * Fungsi untuk memutuskan koneksi database
 */
export async function disconnectDatabase() {
  try {
    await prisma.$disconnect();
    console.log('✅ Database disconnected successfully');
  } catch (error) {
    console.error('❌ Database disconnection failed:', error);
    throw error;
  }
}