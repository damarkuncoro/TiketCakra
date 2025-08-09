# Auth Module - Modular Structure

File auth.ts telah direfactor menjadi struktur modular yang mengikuti prinsip Single Responsibility Principle (SRP), DRY, KISS, YAGNI, dan SOLID.

## Struktur Folder

```
auth/
├── controllers/           # Request handlers
│   ├── auth.controller.ts  # Authentication endpoints
│   └── user.controller.ts  # User management endpoints (admin)
├── services/              # Business logic
│   ├── auth.service.ts    # Authentication services
│   └── user.service.ts    # User management services
├── validators/            # Input validation
│   └── auth.validators.ts # Zod schemas
├── types/                 # Type definitions
│   └── auth.types.ts      # Interfaces and types
├── auth.routes.ts         # Route definitions
├── index.ts              # Module exports
└── README.md             # Documentation
```

## Komponen

### 1. Types (`types/auth.types.ts`)
- Interface untuk data transfer objects
- Type definitions untuk request/response
- JWT payload interface

### 2. Validators (`validators/auth.validators.ts`)
- Zod schemas untuk validasi input
- Type inference dari schemas
- Centralized validation logic

### 3. Services (`services/`)

#### AuthService (`auth.service.ts`)
- Login/logout logic
- Token generation dan refresh
- Password hashing dan verification
- Profile management

#### UserService (`user.service.ts`)
- User CRUD operations (admin only)
- User status management
- Admin role validation

### 4. Controllers (`controllers/`)

#### AuthController (`auth.controller.ts`)
- `/login` - User authentication
- `/logout` - User logout
- `/refresh` - Token refresh
- `/me` - Get current user
- `/profile` - Update profile
- `/change-password` - Change password
- Test endpoints

#### UserController (`user.controller.ts`)
- `/register` - Create new user (admin)
- `/users` - Get all users (admin)
- `/users/:id` - Update user (admin)
- `/users/:id` - Delete user (admin)
- `/users/:id/toggle-status` - Toggle user status (admin)

### 5. Routes (`auth.routes.ts`)
- Route definitions dengan middleware
- Mapping endpoints ke controllers
- Middleware authentication

## Keuntungan Refactoring

### 1. **Single Responsibility Principle (SRP)**
- Setiap file memiliki tanggung jawab yang jelas
- Controllers hanya menangani HTTP requests
- Services hanya menangani business logic
- Validators hanya menangani input validation

### 2. **Maintainability**
- Kode lebih mudah dibaca dan dipahami
- Perubahan pada satu komponen tidak mempengaruhi yang lain
- Testing lebih mudah dengan unit yang terpisah

### 3. **Reusability**
- Services dapat digunakan kembali di controller lain
- Validators dapat digunakan di berbagai endpoint
- Types dapat digunakan di seluruh aplikasi

### 4. **Scalability**
- Mudah menambah endpoint baru
- Mudah menambah business logic baru
- Struktur yang konsisten untuk pengembangan tim

### 5. **Type Safety**
- TypeScript interfaces yang jelas
- Zod validation dengan type inference
- Compile-time error detection

## Migration

File `auth.ts` lama telah di-backup ke `auth.ts.backup` dan diganti dengan struktur modular baru. Import statement tetap kompatibel:

```typescript
// Tetap berfungsi
import { authRoutes } from './routes/auth';
```

## Best Practices

1. **Error Handling**: Setiap layer menangani error sesuai tanggung jawabnya
2. **Validation**: Input validation di controller level
3. **Business Logic**: Semua logic bisnis di service layer
4. **Type Safety**: Menggunakan TypeScript dan Zod untuk type safety
5. **Security**: Password hashing, JWT token, role-based access

## Testing

Dengan struktur modular ini, testing menjadi lebih mudah:
- Unit test untuk services
- Integration test untuk controllers
- Validation test untuk schemas
- Type checking dengan TypeScript