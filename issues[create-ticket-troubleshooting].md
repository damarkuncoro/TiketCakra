# Troubleshooting: Tiket Baru Tidak Dapat Dibuat

## Status Verifikasi

✅ **Backend API**: Berfungsi normal (diverifikasi dengan curl)
✅ **Server**: Running di http://localhost:3001
✅ **Frontend**: Running di http://localhost:5173
✅ **Database**: Terhubung dengan sukses
✅ **Enum Mapping**: Sudah diperbaiki di CreateTicketPage.tsx

## Kemungkinan Penyebab

### 1. Token Autentikasi Kedaluwarsa
**Gejala**: Error 401 Unauthorized di Network tab
**Solusi**: 
- Logout dan login ulang
- Periksa localStorage untuk token yang valid

### 2. Masalah Validasi Data
**Gejala**: Error 400 Bad Request di Network tab
**Solusi**: 
- Periksa format data yang dikirim
- Pastikan enum mapping berfungsi dengan benar

### 3. Network/CORS Issues
**Gejala**: Request gagal atau blocked
**Solusi**: 
- Periksa CORS configuration di server
- Pastikan API_BASE_URL benar

## Langkah Debugging

### 1. Buka Browser Developer Tools
```bash
# Buka aplikasi di browser
open http://localhost:5173

# Tekan F12 untuk membuka Developer Tools
# Atau klik kanan -> Inspect Element
```

### 2. Login dan Test Create Ticket
1. Login dengan kredensial: `admin` / `admin123`
2. Navigasi ke halaman "Buat Tiket Baru"
3. Isi form dengan data test:
   - Nomor Pelanggan: `PLG005`
   - Kategori: `Technical`
   - Deskripsi: `Test issue`
   - Prioritas: `Sedang`
   - Status: `Terbuka`

### 3. Monitor Console Tab
Periksa error messages di Console tab:

```javascript
// Error autentikasi
"Unauthorized" atau "401"

// Error validasi
"Bad Request" atau "400"

// Error network
"Failed to fetch" atau "CORS"
```

### 4. Monitor Network Tab
Periksa request yang dikirim:

```http
# Request yang benar
POST /api/tickets
Content-Type: application/json
Authorization: Bearer <valid-token>

# Body yang benar
{
  "ticketNumber": "TKT-123456",
  "customerNumber": "PLG005",
  "issueDescription": "Test issue",
  "priority": "MEDIUM",
  "status": "OPEN",
  "category": "Technical"
}
```

## Solusi Berdasarkan Error

### Error 401 Unauthorized
```javascript
// Hapus token lama dan login ulang
localStorage.removeItem('authToken');
localStorage.removeItem('user');

// Atau refresh halaman dan login ulang
window.location.reload();
```

### Error 400 Bad Request
1. Periksa data yang dikirim di Network tab
2. Pastikan enum mapping berfungsi:

```typescript
// Periksa di CreateTicketPage.tsx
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
```

### Error Network/CORS
1. Periksa server backend masih running
2. Periksa API_BASE_URL di api.ts:

```typescript
// Pastikan URL benar
const API_BASE_URL = 'http://localhost:3001/api';
```

## Test Manual dengan cURL

Jika frontend bermasalah, test backend secara langsung:

```bash
# 1. Login untuk mendapatkan token
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# 2. Copy token dari response

# 3. Test create ticket
curl -X POST http://localhost:3001/api/tickets \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{
    "ticketNumber": "TKT-TEST-003",
    "customerNumber": "PLG005",
    "issueDescription": "Test manual",
    "priority": "MEDIUM",
    "status": "OPEN",
    "category": "Technical"
  }'
```

## Checklist Debugging

- [ ] Server backend running (http://localhost:3001)
- [ ] Frontend running (http://localhost:5173)
- [ ] Login berhasil dengan admin/admin123
- [ ] Token tersimpan di localStorage
- [ ] Form create ticket dapat diakses
- [ ] Developer Tools terbuka
- [ ] Console tab tidak menunjukkan error
- [ ] Network tab menunjukkan request berhasil
- [ ] Data enum ter-mapping dengan benar

## File Terkait

- **Frontend Form**: `components/CreateTicketPage.tsx`
- **API Layer**: `lib/api.ts`
- **Hooks**: `lib/hooks.ts`
- **Backend Route**: `server/routes/tickets.ts`
- **Auth Context**: `contexts/AuthContext.tsx`

## Jika Masalah Persisten

1. **Restart Development Servers**:
   ```bash
   # Terminal 1: Restart backend
   npx tsx watch server/index.ts
   
   # Terminal 2: Restart frontend
   npm run dev
   ```

2. **Clear Browser Cache**:
   - Hard refresh: Ctrl+Shift+R (Windows) atau Cmd+Shift+R (Mac)
   - Clear localStorage: Developer Tools -> Application -> Local Storage

3. **Check Database**:
   ```bash
   # Periksa koneksi database
   npx prisma studio
   ```

## Status

- [x] Backend API verified working
- [x] Enum mapping implemented
- [ ] Frontend issue identified
- [ ] Root cause determined
- [ ] Solution implemented

**Tanggal**: $(date)
**Priority**: High
**Status**: Investigating