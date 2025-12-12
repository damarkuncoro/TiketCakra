# Customer Components

Folder ini berisi semua komponen yang terkait dengan manajemen pelanggan. Struktur ini telah direfactor untuk menerapkan prinsip **DRY (Don't Repeat Yourself)**, **SRP (Single Responsibility Principle)**, dan **KISS (Keep It Simple, Stupid)**.

## 📁 Struktur Folder

```
components/customer/
├── components/           # Komponen yang dapat digunakan kembali
│   ├── LoadingSpinner.tsx
│   ├── ErrorMessage.tsx
│   ├── SearchInput.tsx
│   ├── StatCard.tsx
│   ├── ConfirmationModal.tsx
│   └── index.ts
├── utils/               # Fungsi utilitas
│   └── customerUtils.ts
├── CustomerForm.tsx     # Form untuk create/edit customer
├── CustomerCard.tsx     # Kartu customer untuk tampilan mobile
├── CustomerCardList.tsx # List kartu customer
├── CustomersTable.tsx   # Tabel customer untuk desktop
├── SearchFilter.tsx     # Komponen pencarian dan filter
├── EmptyState.tsx       # Tampilan ketika tidak ada data
├── CustomerManagement.tsx # Halaman utama manajemen customer
├── CustomersPage.tsx    # Halaman daftar customer
├── NewCustomers.tsx     # Halaman tambah customer baru
├── EditCustomers.tsx    # Halaman edit customer
├── useCustomerModal.ts  # Hook untuk modal customer
├── useCustomerSearch.ts # Hook untuk pencarian customer
├── index.ts            # Export semua komponen
└── README.md           # Dokumentasi ini
```

## 🎯 Komponen Utama

- **CustomerManagement.tsx**: Halaman utama untuk manajemen customer dengan fitur CRUD lengkap
- **CustomersPage.tsx**: Halaman daftar customer dengan pencarian dan filter
- **NewCustomers.tsx**: Halaman khusus untuk menambah customer baru
- **EditCustomers.tsx**: Halaman khusus untuk mengedit customer yang sudah ada
- **CustomerForm.tsx**: Form untuk membuat dan mengedit customer
- **CustomerCard.tsx**: Komponen kartu customer untuk tampilan mobile
- **CustomerCardList.tsx**: List komponen kartu customer
- **CustomersTable.tsx**: Tabel customer untuk tampilan desktop
- **SearchFilter.tsx**: Komponen untuk pencarian dan filter customer
- **EmptyState.tsx**: Komponen untuk menampilkan state kosong

## Prinsip yang Diterapkan

### 1. DRY (Don't Repeat Yourself)
- **Komponen Reusable**: Dibuat komponen seperti `LoadingSpinner`, `ErrorMessage`, `SearchInput`, dll yang dapat digunakan di berbagai tempat
- **Fungsi Utilitas**: Fungsi seperti `formatCurrency`, `formatDate`, `filterCustomers` dipindahkan ke `customerUtils.ts`
- **Centralized Exports**: File `index.ts` untuk memudahkan import

### 2. SRP (Single Responsibility Principle)
- **CustomerForm**: Hanya bertanggung jawab untuk form customer
- **CustomerCard**: Hanya untuk tampilan kartu customer
- **SearchInput**: Hanya untuk input pencarian
- **LoadingSpinner**: Hanya untuk indikator loading
- **ErrorMessage**: Hanya untuk menampilkan pesan error

### 3. KISS (Keep It Simple, Stupid)
- Komponen dibuat sesederhana mungkin
- Logika kompleks dipindahkan ke utility functions
- Interface yang jelas dan mudah dipahami
- Minimal dependencies antar komponen

## Komponen Reusable

### LoadingSpinner
```tsx
<LoadingSpinner message="Loading..." size="md" />
```

### ErrorMessage
```tsx
<ErrorMessage 
  title="Error" 
  message="Something went wrong" 
  variant="error" 
/>
```

### SearchInput
```tsx
<SearchInput 
  value={searchTerm} 
  onChange={setSearchTerm} 
  placeholder="Search..." 
/>
```

### StatCard
```tsx
<StatCard 
  title="Total Customers" 
  value="150" 
  icon="fas fa-users" 
  iconColor="text-blue-500" 
/>
```

### ConfirmationModal
```tsx
<ConfirmationModal 
  isOpen={isOpen}
  title="Delete Customer"
  message="Are you sure?"
  onConfirm={handleDelete}
  onCancel={handleCancel}
  variant="danger"
/>
```

## Utility Functions

### customerUtils.ts
- `formatCurrency(amount)`: Format mata uang IDR
- `formatDate(date)`: Format tanggal Indonesia
- `filterCustomers(customers, searchTerm)`: Filter daftar customer
- `generateCustomerNumber()`: Generate nomor customer
- `validateCustomerForm(data)`: Validasi form customer
- `getCustomerInitials(name)`: Ambil inisial nama
- `calculateTotalRevenue(customers)`: Hitung total pendapatan

## Hooks

### useCustomerModal
Hook untuk mengelola state modal customer

### useCustomerSearch
Hook untuk mengelola pencarian customer

## 📖 Contoh Penggunaan

### Import Komponen
```typescript
// Import komponen utama
import { 
  CustomerManagement, 
  CustomersPage, 
  NewCustomers,
  EditCustomers,
  CustomerForm 
} from './components/customer';

// Import komponen yang dapat digunakan kembali
import { 
  LoadingSpinner, 
  ErrorMessage, 
  SearchInput, 
  StatCard, 
  ConfirmationModal 
} from './components/customer/components';

// Import utilitas
import { 
  formatCurrency, 
  formatDate, 
  filterCustomers, 
  calculateTotalRevenue 
} from './components/customer/utils/customerUtils';

// Import hooks
import { useCustomerModal, useCustomerSearch } from './components/customer';
```

### Routing dan Navigasi
```typescript
// Contoh routing untuk halaman customer
import { Routes, Route } from 'react-router-dom';
import { CustomersPage, NewCustomers, EditCustomers } from './components/customer';

function CustomerRoutes() {
  return (
    <Routes>
      <Route path="/customers" element={<CustomersPage />} />
      <Route path="/customers/new" element={<NewCustomers />} />
      <Route path="/customers/:id/edit" element={<EditCustomers />} />
    </Routes>
  );
}
```

## 🎯 Manfaat Refactoring

### Pemisahan Halaman (Page Separation)
- **CustomersPage.tsx**: Fokus pada tampilan daftar customer dengan pencarian dan filter
- **NewCustomers.tsx**: Khusus untuk form pembuatan customer baru dengan validasi
- **EditCustomers.tsx**: Khusus untuk form edit customer dengan pre-filled data
- Setiap halaman memiliki tanggung jawab yang jelas dan tidak saling tumpang tindih

### DRY (Don't Repeat Yourself)
- Komponen seperti `LoadingSpinner`, `ErrorMessage`, `SearchInput` dapat digunakan di berbagai tempat
- Fungsi utilitas seperti `formatCurrency`, `formatDate` tidak perlu diduplikasi
- Hook seperti `useCustomerModal`, `useCustomerSearch` dapat digunakan kembali

### SRP (Single Responsibility Principle)
- Setiap komponen memiliki tanggung jawab yang jelas dan spesifik
- `LoadingSpinner` hanya untuk menampilkan loading
- `ErrorMessage` hanya untuk menampilkan pesan error
- `SearchInput` hanya untuk input pencarian
- Setiap halaman memiliki satu tujuan utama

### KISS (Keep It Simple, Stupid)
- Komponen dibuat sesederhana mungkin
- Interface yang jelas dan mudah dipahami
- Tidak ada kompleksitas yang tidak perlu
- Pemisahan halaman membuat kode lebih mudah dipahami dan dimaintain

### Keuntungan Lainnya
1. **Maintainability**: Kode lebih mudah dipelihara
2. **Reusability**: Komponen dapat digunakan kembali
3. **Testability**: Setiap komponen dapat ditest secara terpisah
4. **Scalability**: Mudah menambah fitur baru
5. **Consistency**: UI yang konsisten di seluruh aplikasi
6. **Performance**: Bundle size lebih kecil karena tree shaking