# Issues: Error 400 Bad Request Saat Membuat Tiket Baru

## Deskripsi Masalah

Pengguna mengalami error `400 Bad Request` saat mencoba membuat tiket baru melalui halaman Create Ticket. Error ini terjadi meskipun semua field form telah diisi dengan benar dan token autentikasi valid.

## Gejala

- Error `400 Bad Request` muncul saat submit form create ticket
- Data yang dikirim terlihat lengkap dan valid
- Token autentikasi sudah benar
- Backend menolak request dengan status 400

## Akar Masalah

**Ketidaksesuaian format nilai enum antara frontend dan backend:**

### Frontend (CreateTicketPage.tsx)
- Mengirim nilai enum dalam bahasa Indonesia:
  - `priority: 'Sedang'` (dari enum Priority.MEDIUM)
  - `status: 'Open'` (dari enum TicketStatus.OPEN)

### Backend (server/routes/tickets.ts)
- Mengharapkan nilai enum dalam bahasa Inggris:
  - `priority: 'MEDIUM'`
  - `status: 'OPEN'`

### Skema Validasi Zod
```typescript
// Backend validation schema
const createTicketSchema = z.object({
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  status: z.enum(['OPEN', 'IN_PROGRESS', 'CLOSED'])
});
```

## Solusi

### 1. Mapping Konversi Enum di Frontend

Tambahkan mapping konversi di `CreateTicketPage.tsx` sebelum mengirim data ke API:

```typescript
// Convert enum values to backend format
const priorityMap = {
  [Priority.LOW]: 'LOW',
  [Priority.MEDIUM]: 'MEDIUM', 
  [Priority.HIGH]: 'HIGH'
};

const statusMap = {
  [TicketStatus.OPEN]: 'OPEN',
  [TicketStatus.IN_PROGRESS]: 'IN_PROGRESS',
  [TicketStatus.CLOSED]: 'CLOSED'
};

// Dalam handleSubmit
const ticketData = {
  ticketNumber,
  customerNumber,
  issueDescription,
  priority: priorityMap[priority],
  status: statusMap[status],
  category
};
```

### 2. File yang Dimodifikasi

- **File**: `/Users/damarkuncoro/TiketCakra/components/CreateTicketPage.tsx`
- **Perubahan**: Menambahkan mapping konversi enum sebelum memanggil `createTicket()`

## Pengujian

### Test Manual dengan cURL
```bash
# Login untuk mendapatkan token
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# Test create ticket dengan format yang benar
curl -X POST http://localhost:3000/api/tickets \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "ticketNumber": "TKT-TEST-001",
    "customerNumber": "PLG005",
    "issueDescription": "Test issue",
    "priority": "MEDIUM",
    "status": "OPEN",
    "category": "Technical"
  }'
```

### Hasil Pengujian
- ✅ API endpoint berfungsi dengan response 201 Created
- ✅ Data tiket tersimpan dengan benar di database
- ✅ Relasi customer otomatis terhubung
- ✅ Frontend dapat membuat tiket tanpa error

## Pencegahan di Masa Depan

### 1. Konsistensi Enum
- Pastikan nilai enum konsisten antara frontend dan backend
- Gunakan enum Prisma untuk definisi di schema database
- Dokumentasikan mapping enum yang digunakan

### 2. Validasi Terpusat
- Buat utility function untuk konversi enum
- Implementasikan validasi di level service layer
- Tambahkan unit test untuk mapping enum

### 3. Type Safety
```typescript
// Contoh utility function untuk konversi enum
export const convertEnumToBackend = {
  priority: (frontendValue: Priority): string => {
    const map = {
      [Priority.LOW]: 'LOW',
      [Priority.MEDIUM]: 'MEDIUM',
      [Priority.HIGH]: 'HIGH'
    };
    return map[frontendValue];
  },
  status: (frontendValue: TicketStatus): string => {
    const map = {
      [TicketStatus.OPEN]: 'OPEN',
      [TicketStatus.IN_PROGRESS]: 'IN_PROGRESS',
      [TicketStatus.CLOSED]: 'CLOSED'
    };
    return map[frontendValue];
  }
};
```

## Referensi

- **Prisma Schema**: `prisma/schema.prisma`
- **Types Definition**: `types.ts`
- **Backend Validation**: `server/routes/tickets.ts`
- **Frontend Form**: `components/CreateTicketPage.tsx`
- **API Layer**: `lib/api.ts`

## Status

- [x] Masalah teridentifikasi
- [x] Solusi diimplementasikan
- [x] Pengujian berhasil
- [x] Dokumentasi dibuat

**Tanggal Penyelesaian**: $(date)
**Severity**: Medium
**Impact**: Pengguna tidak dapat membuat tiket baru
**Resolution Time**: ~2 jam