import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

/**
 * Seed data untuk user admin default
 */
async function seedAuth() {
  try {
    console.log('🌱 Seeding authentication data...');

    // Cek apakah sudah ada admin
    const existingAdmin = await prisma.user.findFirst({
      where: { role: 'ADMIN' }
    });

    if (existingAdmin) {
      console.log('✅ Admin user already exists');
      return;
    }

    // Hash password untuk admin default
    const saltRounds = 12;
    const defaultPassword = 'admin123';
    const hashedPassword = await bcrypt.hash(defaultPassword, saltRounds);

    // Buat admin default
    const adminUser = await prisma.user.create({
      data: {
        username: 'admin',
        email: 'admin@tiketcakra.com',
        password: hashedPassword,
        role: 'ADMIN',
        isActive: true
      }
    });

    console.log('✅ Default admin user created:');
    console.log('   Username: admin');
    console.log('   Email: admin@tiketcakra.com');
    console.log('   Password: admin123');
    console.log('   Role: ADMIN');
    console.log('');
    console.log('⚠️  IMPORTANT: Please change the default password after first login!');

    // Buat operator demo
    const operatorPassword = 'operator123';
    const hashedOperatorPassword = await bcrypt.hash(operatorPassword, saltRounds);

    const operatorUser = await prisma.user.create({
      data: {
        username: 'operator',
        email: 'operator@tiketcakra.com',
        password: hashedOperatorPassword,
        role: 'OPERATOR',
        isActive: true
      }
    });

    console.log('✅ Default operator user created:');
    console.log('   Username: operator');
    console.log('   Email: operator@tiketcakra.com');
    console.log('   Password: operator123');
    console.log('   Role: OPERATOR');
    console.log('');
    console.log('⚠️  IMPORTANT: Please change the default password after first login!');

  } catch (error) {
    console.error('❌ Error seeding authentication data:', error);
    throw error;
  }
}

/**
 * Main function untuk menjalankan seed
 */
async function main() {
  try {
    await seedAuth();
    console.log('🎉 Authentication seeding completed successfully!');
  } catch (error) {
    console.error('❌ Authentication seeding failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Jalankan jika file ini dieksekusi langsung
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { seedAuth };