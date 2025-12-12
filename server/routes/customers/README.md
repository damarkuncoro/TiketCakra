# Customer Module - SRP Implementation

Modul customer telah dipisahkan menjadi beberapa file sesuai dengan prinsip Single Responsibility Principle (SRP).

## Struktur File

```
server/routes/customers/
├── README.md           # Dokumentasi modul
├── index.ts           # Export semua komponen
├── validation.ts      # Schema validasi Zod
├── repository.ts      # Operasi database
├── controller.ts      # Logika bisnis
└── routes.ts          # Definisi endpoint
```

## Deskripsi File

### 1. `validation.ts`
- **Tanggung Jawab**: Validasi data input
- **Berisi**: Schema Zod untuk create dan update customer
- **Export**: `createCustomerSchema`, `updateCustomerSchema`, types

### 2. `repository.ts`
- **Tanggung Jawab**: Operasi database
- **Berisi**: Class `CustomerRepository` dengan method CRUD
- **Export**: `CustomerRepository`

### 3. `controller.ts`
- **Tanggung Jawab**: Logika bisnis dan handling request/response
- **Berisi**: Class `CustomerController` dengan method untuk setiap endpoint
- **Export**: `CustomerController`

### 4. `routes.ts`
- **Tanggung Jawab**: Definisi endpoint dan routing
- **Berisi**: Router Express dengan endpoint customer
- **Export**: `default router`

### 5. `index.ts`
- **Tanggung Jawab**: Central export untuk semua komponen
- **Berisi**: Re-export semua komponen modul

## Keuntungan SRP Implementation

1. **Maintainability**: Setiap file memiliki tanggung jawab yang jelas
2. **Testability**: Mudah untuk unit testing setiap komponen
3. **Reusability**: Komponen dapat digunakan kembali di tempat lain
4. **Scalability**: Mudah untuk menambah fitur baru
5. **Separation of Concerns**: Validasi, database, dan logika bisnis terpisah

## Logging

Setiap layer memiliki logging yang konsisten:
- 🔍 untuk memulai proses
- ✅ untuk proses berhasil
- ❌ untuk error
- 🎯 untuk controller
- 📝 untuk data logging

## Usage

```typescript
// Import individual components
import { CustomerController } from './customers/controller';
import { CustomerRepository } from './customers/repository';
import { createCustomerSchema } from './customers/validation';

// Import all at once
import { CustomerController, CustomerRepository, createCustomerSchema } from './customers';

// Import routes
import customerRoutes from './customers/routes';
```