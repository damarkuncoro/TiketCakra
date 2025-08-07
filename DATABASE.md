# Database Setup - TiketCakra

Dokumentasi setup dan penggunaan database untuk aplikasi TiketCakra menggunakan Prisma ORM.

## 🗄️ Database Schema

Aplikasi ini menggunakan SQLite sebagai database dengan schema berikut:

### Tables

#### 1. **customers** - Data Pelanggan
- `id` (String, Primary Key)
- `customerNumber` (String, Unique) - Nomor pelanggan
- `name` (String) - Nama pelanggan
- `subscriptionDate` (DateTime) - Tanggal berlangganan
- `speed` (String) - Kecepatan internet
- `price` (Int) - Harga paket
- `taxId` (String, Optional) - NPWP
- `phoneNumber` (String) - Nomor telepon
- `address` (String) - Alamat
- `topology` (String, Optional) - Topologi jaringan
- `notes` (String, Optional) - Catatan
- `createdAt` (DateTime) - Waktu dibuat
- `updatedAt` (DateTime) - Waktu diupdate

#### 2. **tickets** - Data Tiket
- `id` (String, Primary Key)
- `ticketNumber` (String, Unique) - Nomor tiket
- `customerNumber` (String, Foreign Key) - Referensi ke pelanggan
- `issueDescription` (String) - Deskripsi masalah
- `priority` (Enum: LOW, MEDIUM, HIGH) - Prioritas
- `status` (Enum: OPEN, IN_PROGRESS, CLOSED) - Status
- `category` (String, Optional) - Kategori masalah
- `createdAt` (DateTime) - Waktu dibuat
- `updatedAt` (DateTime) - Waktu diupdate

#### 3. **ticket_histories** - History Tiket
- `id` (String, Primary Key)
- `ticketId` (String, Foreign Key) - Referensi ke tiket
- `timestamp` (DateTime) - Waktu perubahan
- `changedBy` (String) - Siapa yang mengubah
- `type` (Enum: LOG, MESSAGE) - Tipe history
- `content` (String) - Konten perubahan

#### 4. **ticket_resolutions** - Resolusi Tiket
- `id` (String, Primary Key)
- `ticketId` (String, Unique, Foreign Key) - Referensi ke tiket
- `solution` (String) - Solusi yang diberikan
- `closedBy` (String) - Siapa yang menutup
- `closedAt` (DateTime) - Waktu ditutup

## 🚀 Setup Database

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Generate Prisma Client
```bash
pnpm db:generate
```

### 3. Push Schema ke Database
```bash
pnpm db:push
```

### 4. Seed Database dengan Data Awal
```bash
pnpm db:seed
```

## 📝 Available Scripts

- `pnpm db:generate` - Generate Prisma client
- `pnpm db:push` - Push schema ke database tanpa migrasi
- `pnpm db:migrate` - Buat dan jalankan migrasi
- `pnpm db:studio` - Buka Prisma Studio untuk melihat data
- `pnpm db:seed` - Isi database dengan data awal

## 🔧 Development Workflow

### Menambah Field Baru
1. Edit `prisma/schema.prisma`
2. Jalankan `pnpm db:push` untuk development
3. Atau `pnpm db:migrate` untuk production

### Melihat Data
```bash
pnpm db:studio
```
Buka browser di `http://localhost:5555`

### Reset Database
```bash
# Hapus file database
rm prisma/dev.db

# Push schema lagi
pnpm db:push

# Seed ulang
pnpm db:seed
```

## 📊 Data Relationships

```
Customer (1) -----> (N) Ticket
                      |
                      v
                 TicketHistory (N)
                      |
                      v
                TicketResolution (0..1)
```

## 🔍 Query Examples

### Mendapatkan semua tiket dengan data pelanggan
```typescript
const tickets = await prisma.ticket.findMany({
  include: {
    customer: true,
    history: true,
    resolution: true
  }
});
```

### Mendapatkan pelanggan dengan jumlah tiket
```typescript
const customers = await prisma.customer.findMany({
  include: {
    tickets: {
      select: {
        id: true,
        status: true
      }
    }
  }
});
```

## 🛡️ Validasi Data

Aplikasi menggunakan Zod untuk validasi input. Schema validasi tersedia di `lib/validations.ts`.

## 📁 File Structure

```
prisma/
├── schema.prisma    # Schema database
└── seed.ts         # Data seed

lib/
├── database.ts     # Konfigurasi Prisma client
├── validations.ts  # Schema validasi Zod
└── services.ts     # Service layer untuk database operations
```

## 🚨 Troubleshooting

### Error: "Prisma Client not generated"
```bash
pnpm db:generate
```

### Error: "Database does not exist"
```bash
pnpm db:push
```

### Error saat seeding
```bash
# Pastikan database sudah di-push
pnpm db:push

# Jalankan seed lagi
pnpm db:seed
```

## 🔐 Environment Variables

Pastikan file `.env` berisi:
```
DATABASE_URL="file:./dev.db"
GEMINI_API_KEY="your-api-key"
```