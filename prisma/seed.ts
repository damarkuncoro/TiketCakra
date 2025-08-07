import { PrismaClient } from '@prisma/client';

// Constants untuk menggantikan enum
const Priority = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH'
} as const;

const TicketStatus = {
  OPEN: 'OPEN',
  IN_PROGRESS: 'IN_PROGRESS',
  CLOSED: 'CLOSED'
} as const;

const HistoryType = {
  LOG: 'LOG',
  MESSAGE: 'MESSAGE'
} as const;

const prisma = new PrismaClient();

/**
 * Fungsi untuk membuat data seed pelanggan
 */
async function createCustomers() {
  const customers = [
    {
      customerNumber: 'PLG001',
      name: 'Budi Santoso',
      subscriptionDate: new Date('2023-01-15'),
      speed: '50 Mbps',
      price: 350000,
      taxId: '85.736.444.8-123.456',
      phoneNumber: '081234567890',
      address: 'Jl. Merdeka No. 10, Jakarta Pusat, DKI Jakarta',
      topology: 'FTTH (Fiber to the Home)',
      notes: 'Pelanggan loyal, prioritas penanganan tinggi.'
    },
    {
      customerNumber: 'PLG002',
      name: 'Siti Aminah',
      subscriptionDate: new Date('2022-11-20'),
      speed: '100 Mbps',
      price: 550000,
      phoneNumber: '081298765432',
      address: 'Jl. Pahlawan No. 45, Surabaya, Jawa Timur',
      topology: 'FTTH',
      notes: 'Pembayaran selalu tepat waktu.'
    },
    {
      customerNumber: 'PLG003',
      name: 'Joko Widodo',
      subscriptionDate: new Date('2024-02-10'),
      speed: '30 Mbps',
      price: 280000,
      phoneNumber: '085611223344',
      address: 'Jl. Kebangsaan Timur No. 1, Solo, Jawa Tengah',
      notes: 'Pelanggan baru.'
    },
    {
      customerNumber: 'PLG004',
      name: 'Dewi Lestari',
      subscriptionDate: new Date('2021-05-05'),
      speed: '20 Mbps',
      price: 250000,
      phoneNumber: '087755667788',
      address: 'Jl. Cendrawasih V Blok C5 No. 2, Bandung, Jawa Barat'
    },
    {
      customerNumber: 'PLG005',
      name: 'Agus Salim',
      subscriptionDate: new Date('2023-08-01'),
      speed: '75 Mbps',
      price: 450000,
      taxId: '91.222.333.4-789.012',
      phoneNumber: '081123459876',
      address: 'Komp. Griya Indah Permai, Blok Z-11, Medan, Sumatera Utara',
      topology: 'FTTH'
    },
    {
      customerNumber: 'PLG006',
      name: 'Rina Hartono',
      subscriptionDate: new Date('2024-01-02'),
      speed: '100 Mbps',
      price: 550000,
      phoneNumber: '082187651234',
      address: 'Apartemen Park View, Tower B, Lt. 15 Unit 08, Jakarta Selatan'
    },
    {
      customerNumber: 'PLG007',
      name: 'Eko Prasetyo',
      subscriptionDate: new Date('2022-03-30'),
      speed: '50 Mbps',
      price: 350000,
      phoneNumber: '081345679012',
      address: 'Jl. Diponegoro No. 101, Semarang, Jawa Tengah'
    },
    {
      customerNumber: 'PLG008',
      name: 'Lina Marlina',
      subscriptionDate: new Date('2023-12-18'),
      speed: '30 Mbps',
      price: 280000,
      phoneNumber: '081998877665',
      address: 'Perum. Bumi Sejahtera 2, Jl. Melati No. 8, Yogyakarta'
    }
  ];

  for (const customer of customers) {
    await prisma.customer.upsert({
      where: { customerNumber: customer.customerNumber },
      update: {},
      create: {
        customerNumber: customer.customerNumber,
        name: customer.name,
        subscriptionDate: customer.subscriptionDate,
        speed: customer.speed,
        price: customer.price,
        taxId: customer.taxId,
        phoneNumber: customer.phoneNumber,
        address: customer.address,
        topology: customer.topology,
        notes: customer.notes
      }
    });
  }

  console.log('✅ Customers seeded successfully');
}

/**
 * Fungsi untuk membuat data seed tiket
 */
async function createTickets() {
  const tickets = [
    {
      ticketNumber: 'TKT-001',
      customerNumber: 'PLG001',
      issueDescription: 'Koneksi internet sangat lambat sejak kemarin sore, terutama saat jam sibuk. Sudah coba restart modem tapi tidak membantu.',
      priority: Priority.HIGH,
      status: TicketStatus.OPEN,
      category: 'Koneksi Lambat',
      createdAt: new Date('2024-07-20T10:30:00Z')
    },
    {
      ticketNumber: 'TKT-002',
      customerNumber: 'PLG002',
      issueDescription: 'Internet mati total, lampu indikator LOS di modem menyala merah.',
      priority: Priority.HIGH,
      status: TicketStatus.IN_PROGRESS,
      category: 'Tidak Ada Internet',
      createdAt: new Date('2024-07-21T11:00:00Z')
    },
    {
      ticketNumber: 'TKT-003',
      customerNumber: 'PLG003',
      issueDescription: 'Tagihan bulan ini lebih tinggi dari biasanya, padahal saya tidak upgrade paket. Mohon penjelasannya.',
      priority: Priority.MEDIUM,
      status: TicketStatus.OPEN,
      category: 'Masalah Tagihan',
      createdAt: new Date('2024-07-21T14:15:00Z')
    },
    {
      ticketNumber: 'TKT-004',
      customerNumber: 'PLG004',
      issueDescription: 'Saya ingin bertanya tentang cara setting WiFi extender.',
      priority: Priority.LOW,
      status: TicketStatus.CLOSED,
      category: 'Pertanyaan Umum',
      createdAt: new Date('2024-07-19T09:00:00Z')
    },
    {
      ticketNumber: 'TKT-005',
      customerNumber: 'PLG005',
      issueDescription: 'Sinyal WiFi lemah di lantai 2 rumah saya.',
      priority: Priority.MEDIUM,
      status: TicketStatus.OPEN,
      category: 'Sinyal Lemah',
      createdAt: new Date('2024-07-22T08:45:00Z')
    },
    {
      ticketNumber: 'TKT-006',
      customerNumber: 'PLG006',
      issueDescription: 'Tidak bisa akses beberapa website luar negeri.',
      priority: Priority.MEDIUM,
      status: TicketStatus.IN_PROGRESS,
      category: 'Akses Website',
      createdAt: new Date('2024-07-22T10:00:00Z')
    }
  ];

  for (const ticket of tickets) {
    const createdTicket = await prisma.ticket.upsert({
      where: { ticketNumber: ticket.ticketNumber },
      update: {},
      create: {
        ticketNumber: ticket.ticketNumber,
        customerNumber: ticket.customerNumber,
        issueDescription: ticket.issueDescription,
        priority: ticket.priority,
        status: ticket.status,
        category: ticket.category,
        createdAt: ticket.createdAt
      }
    });

    // Buat history untuk setiap tiket
    await prisma.ticketHistory.upsert({
      where: {
        ticketId_timestamp: {
          ticketId: createdTicket.id,
          timestamp: ticket.createdAt
        }
      },
      update: {},
      create: {
        ticketId: createdTicket.id,
        timestamp: ticket.createdAt,
        changedBy: 'Sistem',
        type: HistoryType.LOG,
        content: 'Tiket dibuat.'
      }
    });

    // Tambah history khusus untuk tiket tertentu
    if (ticket.ticketNumber === 'TKT-002') {
      await prisma.ticketHistory.upsert({
        where: {
          ticketId_timestamp: {
            ticketId: createdTicket.id,
            timestamp: new Date('2024-07-21T11:05:00Z')
          }
        },
        update: {},
        create: {
          ticketId: createdTicket.id,
          timestamp: new Date('2024-07-21T11:05:00Z'),
          changedBy: 'Admin',
          type: HistoryType.LOG,
          content: "Status diubah dari 'Open' menjadi 'In Progress'."
        }
      });

      await prisma.ticketHistory.upsert({
        where: {
          ticketId_timestamp: {
            ticketId: createdTicket.id,
            timestamp: new Date('2024-07-21T11:15:00Z')
          }
        },
        update: {},
        create: {
          ticketId: createdTicket.id,
          timestamp: new Date('2024-07-21T11:15:00Z'),
          changedBy: 'Admin',
          type: HistoryType.MESSAGE,
          content: "Sudah eskalasi ke tim lapangan. Estimasi pengecekan sore ini."
        }
      });
    }

    // Tambah resolusi untuk tiket yang sudah closed
    if (ticket.status === TicketStatus.CLOSED) {
      await prisma.ticketResolution.upsert({
        where: { ticketId: createdTicket.id },
        update: {},
        create: {
          ticketId: createdTicket.id,
          solution: 'Panduan setting WiFi extender telah dikirimkan ke email pelanggan. Pelanggan mengkonfirmasi sudah berhasil.',
          closedBy: 'Admin',
          closedAt: new Date('2024-07-19T09:15:00Z')
        }
      });
    }
  }

  console.log('✅ Tickets seeded successfully');
}

/**
 * Fungsi utama untuk menjalankan seeding
 */
async function main() {
  console.log('🌱 Starting database seeding...');
  
  try {
    await createCustomers();
    await createTickets();
    
    console.log('🎉 Database seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    throw error;
  }
}

/**
 * Jalankan seeding dan tutup koneksi
 */
main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });