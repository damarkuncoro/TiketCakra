import { Ticket, Customer, TicketStatus, Priority, TicketHistory, HistoryType } from './types';

export const initialCustomers: Customer[] = [
  {
    id: 'PLG001',
    customerNumber: 'PLG001',
    name: 'Budi Santoso',
    subscriptionDate: new Date('2023-01-15T00:00:00Z'),
    createdAt: new Date('2023-01-15T00:00:00Z'),
    updatedAt: new Date('2023-01-15T00:00:00Z'),
    speed: '50 Mbps',
    price: 350000,
    taxId: '85.736.444.8-123.456',
    phoneNumber: '081234567890',
    address: 'Jl. Merdeka No. 10, Jakarta Pusat, DKI Jakarta',
    topology: 'FTTH (Fiber to the Home)',
    notes: 'Pelanggan loyal, prioritas penanganan tinggi.'
  },
  {
    id: 'PLG002',
    customerNumber: 'PLG002',
    name: 'Siti Aminah',
    subscriptionDate: new Date('2022-11-20T00:00:00Z'),
    createdAt: new Date('2022-11-20T00:00:00Z'),
    updatedAt: new Date('2022-11-20T00:00:00Z'),
    speed: '100 Mbps',
    price: 550000,
    phoneNumber: '081298765432',
    address: 'Jl. Pahlawan No. 45, Surabaya, Jawa Timur',
    topology: 'FTTH',
    notes: 'Pembayaran selalu tepat waktu.'
  },
  {
    id: 'PLG003',
    customerNumber: 'PLG003',
    name: 'Joko Widodo',
    subscriptionDate: new Date('2024-02-10T00:00:00Z'),
    createdAt: new Date('2024-02-10T00:00:00Z'),
    updatedAt: new Date('2024-02-10T00:00:00Z'),
    speed: '30 Mbps',
    price: 280000,
    phoneNumber: '085611223344',
    address: 'Jl. Kebangsaan Timur No. 1, Solo, Jawa Tengah',
    notes: 'Pelanggan baru.'
  },
  {
    id: 'PLG004',
    customerNumber: 'PLG004',
    name: 'Dewi Lestari',
    subscriptionDate: new Date('2021-05-05T00:00:00Z'),
    createdAt: new Date('2021-05-05T00:00:00Z'),
    updatedAt: new Date('2021-05-05T00:00:00Z'),
    speed: '20 Mbps',
    price: 250000,
    phoneNumber: '087755667788',
    address: 'Jl. Cendrawasih V Blok C5 No. 2, Bandung, Jawa Barat'
  },
  {
    id: 'PLG005',
    customerNumber: 'PLG005',
    name: 'Agus Salim',
    subscriptionDate: new Date('2023-08-01T00:00:00Z'),
    createdAt: new Date('2023-08-01T00:00:00Z'),
    updatedAt: new Date('2023-08-01T00:00:00Z'),
    speed: '75 Mbps',
    price: 450000,
    taxId: '91.222.333.4-789.012',
    phoneNumber: '081123459876',
    address: 'Komp. Griya Indah Permai, Blok Z-11, Medan, Sumatera Utara',
    topology: 'FTTH'
  },
  {
    id: 'PLG006',
    customerNumber: 'PLG006',
    name: 'Rina Hartono',
    subscriptionDate: new Date('2024-01-02T00:00:00Z'),
    createdAt: new Date('2024-01-02T00:00:00Z'),
    updatedAt: new Date('2024-01-02T00:00:00Z'),
    speed: '100 Mbps',
    price: 550000,
    phoneNumber: '082187651234',
    address: 'Apartemen Park View, Tower B, Lt. 15 Unit 08, Jakarta Selatan'
  },
  {
    id: 'PLG007',
    customerNumber: 'PLG007',
    name: 'Eko Prasetyo',
    subscriptionDate: new Date('2022-03-30T00:00:00Z'),
    createdAt: new Date('2022-03-30T00:00:00Z'),
    updatedAt: new Date('2022-03-30T00:00:00Z'),
    speed: '50 Mbps',
    price: 350000,
    phoneNumber: '081345679012',
    address: 'Jl. Diponegoro No. 101, Semarang, Jawa Tengah'
  },
  {
    id: 'PLG008',
    customerNumber: 'PLG008',
    name: 'Lina Marlina',
    subscriptionDate: new Date('2023-12-18T00:00:00Z'),
    createdAt: new Date('2023-12-18T00:00:00Z'),
    updatedAt: new Date('2023-12-18T00:00:00Z'),
    speed: '30 Mbps',
    price: 280000,
    phoneNumber: '081998877665',
    address: 'Perum. Bumi Sejahtera 2, Jl. Melati No. 8, Yogyakarta'
  }
];

const creationHistory = (timestamp: string): TicketHistory[] => ([{
  timestamp: timestamp,
  changedBy: 'Sistem',
  type: HistoryType.LOG,
  content: 'Tiket dibuat.'
}]);

export const initialTickets: Ticket[] = [
  {
    id: 'TKT-001',
    customerName: 'Budi Santoso',
    customerNumber: 'PLG001',
    issueDescription: 'Koneksi internet sangat lambat sejak kemarin sore, terutama saat jam sibuk. Sudah coba restart modem tapi tidak membantu.',
    priority: Priority.HIGH,
    status: TicketStatus.OPEN,
    createdAt: '2024-07-20T10:30:00Z',
    category: 'Koneksi Lambat',
    history: creationHistory('2024-07-20T10:30:00Z')
  },
  {
    id: 'TKT-002',
    customerName: 'Siti Aminah',
    customerNumber: 'PLG002',
    issueDescription: 'Internet mati total, lampu indikator LOS di modem menyala merah.',
    priority: Priority.HIGH,
    status: TicketStatus.IN_PROGRESS,
    createdAt: '2024-07-21T11:00:00Z',
    category: 'Tidak Ada Internet',
    history: [
        ...creationHistory('2024-07-21T11:00:00Z'),
        {
            timestamp: '2024-07-21T11:05:00Z',
            changedBy: 'Admin',
            type: HistoryType.LOG,
            content: "Status diubah dari 'Open' menjadi 'In Progress'."
        },
        {
            timestamp: '2024-07-21T11:15:00Z',
            changedBy: 'Admin',
            type: HistoryType.MESSAGE,
            content: "Sudah eskalasi ke tim lapangan. Estimasi pengecekan sore ini."
        }
    ]
  },
  {
    id: 'TKT-003',
    customerName: 'Joko Widodo',
    customerNumber: 'PLG003',
    issueDescription: 'Tagihan bulan ini lebih tinggi dari biasanya, padahal saya tidak upgrade paket. Mohon penjelasannya.',
    priority: Priority.MEDIUM,
    status: TicketStatus.OPEN,
    createdAt: '2024-07-21T14:15:00Z',
    category: 'Masalah Tagihan',
    history: creationHistory('2024-07-21T14:15:00Z')
  },
  {
    id: 'TKT-004',
    customerName: 'Dewi Lestari',
    customerNumber: 'PLG004',
    issueDescription: 'Saya ingin bertanya tentang cara setting WiFi extender.',
    priority: Priority.LOW,
    status: TicketStatus.CLOSED,
    createdAt: '2024-07-19T09:00:00Z',
    category: 'Pertanyaan Umum',
    history: [
        ...creationHistory('2024-07-19T09:00:00Z'),
        {
            timestamp: '2024-07-19T09:15:00Z',
            changedBy: 'Admin',
            type: HistoryType.LOG,
            content: "Status diubah dari 'Open' menjadi 'Closed'."
        }
    ],
    resolution: {
        solution: 'Panduan setting WiFi extender telah dikirimkan ke email pelanggan. Pelanggan mengkonfirmasi sudah berhasil.',
        closedBy: 'Admin',
        closedAt: '2024-07-19T09:15:00Z'
    }
  },
    {
    id: 'TKT-005',
    customerName: 'Agus Salim',
    customerNumber: 'PLG005',
    issueDescription: 'Sinyal WiFi lemah di lantai 2 rumah saya.',
    priority: Priority.MEDIUM,
    status: TicketStatus.OPEN,
    createdAt: '2024-07-22T08:45:00Z',
    category: 'Sinyal Lemah',
    history: creationHistory('2024-07-22T08:45:00Z')
  },
  {
    id: 'TKT-006',
    customerName: 'Rina Hartono',
    customerNumber: 'PLG006',
    issueDescription: 'Tidak bisa akses beberapa website luar negeri.',
    priority: Priority.MEDIUM,
    status: TicketStatus.IN_PROGRESS,
    createdAt: '2024-07-22T10:00:00Z',
    category: 'Akses Website',
    history: [
        ...creationHistory('2024-07-22T10:00:00Z'),
        {
            timestamp: '2024-07-22T10:10:00Z',
            changedBy: 'Admin',
            type: HistoryType.LOG,
            content: "Status diubah dari 'Open' menjadi 'In Progress'."
        }
    ]
  },
  {
    id: 'TKT-007',
    customerName: 'Eko Prasetyo',
    customerNumber: 'PLG007',
    issueDescription: 'Koneksi sering putus-nyambung (intermittent) setiap beberapa menit.',
    priority: Priority.HIGH,
    status: TicketStatus.OPEN,
    createdAt: '2024-07-22T11:20:00Z',
    category: 'Koneksi Intermittent',
    history: creationHistory('2024-07-22T11:20:00Z')
  },
  {
    id: 'TKT-008',
    customerName: 'Lina Marlina',
    customerNumber: 'PLG008',
    issueDescription: 'Bagaimana cara mengubah password WiFi saya?',
    priority: Priority.LOW,
    status: TicketStatus.CLOSED,
    createdAt: '2024-07-21T18:00:00Z',
    category: 'Pertanyaan Umum',
    history: [
        ...creationHistory('2024-07-21T18:00:00Z'),
        {
            timestamp: '2024-07-21T18:05:00Z',
            changedBy: 'Admin',
            type: HistoryType.LOG,
            content: "Status diubah dari 'Open' menjadi 'Closed'."
        }
    ],
    resolution: {
        solution: 'Link panduan untuk mengubah password WiFi di router ZTE dan Huawei sudah diberikan via WhatsApp.',
        closedBy: 'Admin',
        closedAt: '2024-07-21T18:05:00Z'
    }
  },
];