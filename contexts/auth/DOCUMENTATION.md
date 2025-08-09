# Dokumentasi Komprehensif - Modular Authentication System

## 📋 Daftar Isi

1. [Gambaran Umum](#gambaran-umum)
2. [Arsitektur Sistem](#arsitektur-sistem)
3. [Struktur File](#struktur-file)
4. [API Reference](#api-reference)
5. [Hooks Documentation](#hooks-documentation)
6. [Services Documentation](#services-documentation)
7. [Types & Interfaces](#types--interfaces)
8. [Best Practices](#best-practices)
9. [Troubleshooting](#troubleshooting)
10. [Migration Guide](#migration-guide)

---

## 🎯 Gambaran Umum

Sistem autentikasi modular ini dirancang dengan prinsip **Single Responsibility Principle (SRP)** dan **SOLID** untuk memberikan:

- ✅ **Maintainability**: Setiap modul memiliki tanggung jawab yang jelas
- ✅ **Testability**: Komponen dapat ditest secara independen
- ✅ **Reusability**: Hooks dan services dapat digunakan kembali
- ✅ **Performance**: Optimasi dengan useCallback dan useRef
- ✅ **Type Safety**: Full TypeScript support

---

## 🏗️ Arsitektur Sistem

```
┌─────────────────────────────────────────────────────────────┐
│                    AuthProvider                             │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │ AuthActions │  │ AuthService │  │   AuthLocalStorage  │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │useInitialAuth│ │useAutoRefresh│ │ useFetchInterceptor │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
├─────────────────────────────────────────────────────────────┤
│                     useAuth Hook                            │
│                     useRole Hook                            │
└─────────────────────────────────────────────────────────────┘
```

### Layer Responsibilities:

1. **Provider Layer**: Mengelola state dan context
2. **Service Layer**: Business logic dan API calls
3. **Hook Layer**: Side effects dan lifecycle management
4. **Consumer Layer**: Components yang menggunakan auth

---

## 📁 Struktur File

```
contexts/auth/
├── index.ts                 # Main exports
├── AuthContext.tsx          # Provider dan useAuth hook
├── types.ts                 # TypeScript interfaces
├── authActions.ts           # Authentication actions
├── authService.ts           # API service layer
├── localStorage.ts          # LocalStorage utilities
├── useInitialAuth.ts        # Initial auth check hook
├── useAutoRefresh.ts        # Auto token refresh hook
├── useFetchInterceptor.ts   # Fetch interceptor hook
├── useRole.ts               # Role management hook
├── README.md                # Basic documentation
└── DOCUMENTATION.md         # Comprehensive documentation
```

---

## 📚 API Reference

### AuthProvider

```typescript
interface AuthProviderProps {
  children: React.ReactNode;
}

// Usage
<AuthProvider>
  <App />
</AuthProvider>
```

### useAuth Hook

```typescript
interface AuthContextType {
  authState: AuthState;
  login: (token: string, user: User) => void;
  logout: () => void;
  isLoading: boolean;
  checkAuth: () => Promise<boolean>;
  refreshAuth: () => Promise<boolean>;
}

// Usage
const { authState, login, logout, isLoading } = useAuth();
```

### useRole Hook

```typescript
interface RoleHookReturn {
  hasRole: (role: string) => boolean;
  isAdmin: () => boolean;
  isOperator: () => boolean;
  canAccess: (requiredRoles: string[]) => boolean;
}

// Usage
const { hasRole, isAdmin, canAccess } = useRole();
```

---

## 🎣 Hooks Documentation

### useInitialAuth

**Purpose**: Melakukan pengecekan autentikasi awal saat aplikasi dimuat.

**Features**:
- ✅ Hanya berjalan sekali saat mount
- ✅ Menggunakan useRef untuk mencegah re-render
- ✅ Automatic token validation

```typescript
// Internal usage - tidak perlu dipanggil manual
useInitialAuth(checkAuth);
```

### useAutoRefresh

**Purpose**: Mengelola refresh token otomatis setiap 20 menit.

**Features**:
- ✅ Interval-based refresh (20 menit)
- ✅ Hanya aktif saat user authenticated
- ✅ Automatic cleanup saat logout
- ✅ Error handling untuk failed refresh

```typescript
// Internal usage
useAutoRefresh(authState, setAuthState);
```

### useFetchInterceptor

**Purpose**: Menambahkan token authorization ke semua API requests dan menangani token refresh otomatis.

**Features**:
- ✅ Automatic token injection
- ✅ 401 response handling
- ✅ Automatic retry setelah refresh
- ✅ API endpoint detection

```typescript
// Internal usage
useFetchInterceptor(authState, refreshAuth);
```

### useRole

**Purpose**: Mengelola role-based access control.

**Methods**:

```typescript
const { hasRole, isAdmin, isOperator, canAccess } = useRole();

// Check specific role
if (hasRole('ADMIN')) {
  // Admin only content
}

// Check admin status
if (isAdmin()) {
  // Admin only content
}

// Check operator status
if (isOperator()) {
  // Operator only content
}

// Check multiple roles
if (canAccess(['ADMIN', 'OPERATOR'])) {
  // Content for admin or operator
}
```

---

## 🔧 Services Documentation

### AuthService

**Purpose**: Mengelola semua API calls terkait autentikasi.

**Methods**:

```typescript
class AuthService {
  // Verify token validity
  static async verifyToken(token: string): Promise<User | null>
  
  // Refresh access token
  static async refreshToken(token: string): Promise<RefreshTokenResponse | null>
  
  // Create authorization header
  static createAuthHeader(token: string): Record<string, string>
  
  // Check if URL is API endpoint
  static isApiEndpoint(url: string): boolean
}
```

**Usage Examples**:

```typescript
// Verify token
const user = await AuthService.verifyToken(token);
if (user) {
  console.log('Token valid:', user);
}

// Refresh token
const refreshResult = await AuthService.refreshToken(currentToken);
if (refreshResult) {
  console.log('New token:', refreshResult.token);
}

// Create auth header
const headers = AuthService.createAuthHeader(token);
// Result: { 'Authorization': 'Bearer token123' }

// Check API endpoint
const isApi = AuthService.isApiEndpoint('http://localhost:3001/api/users');
// Result: true
```

### AuthLocalStorage

**Purpose**: Mengelola penyimpanan data autentikasi di localStorage.

**Methods**:

```typescript
class AuthLocalStorage {
  // Token management
  static saveToken(token: string): void
  static getToken(): string | null
  static removeToken(): void
  
  // User data management
  static saveUser(user: User): void
  static getUser(): User | null
  static removeUser(): void
  
  // Clear all auth data
  static clearAll(): void
}
```

**Usage Examples**:

```typescript
// Save auth data
AuthLocalStorage.saveToken('jwt-token-here');
AuthLocalStorage.saveUser({ id: 1, name: 'John', role: 'ADMIN' });

// Retrieve auth data
const token = AuthLocalStorage.getToken();
const user = AuthLocalStorage.getUser();

// Clear auth data
AuthLocalStorage.clearAll();
```

### AuthActions

**Purpose**: Mengelola semua operasi autentikasi dengan state management.

**Methods**:

```typescript
class AuthActions {
  // Login user
  static login(
    token: string, 
    user: User, 
    setAuthState: (state: AuthState) => void,
    setIsLoading: (loading: boolean) => void
  ): void
  
  // Logout user
  static logout(setAuthState: (state: AuthState) => void): void
  
  // Check authentication from localStorage
  static async checkAuth(
    setAuthState: (state: AuthState) => void,
    setIsLoading: (loading: boolean) => void
  ): Promise<boolean>
  
  // Refresh authentication
  static async refreshAuth(
    setAuthState: (state: AuthState) => void
  ): Promise<boolean>
  
  // Handle session expired
  static handleSessionExpired(
    setAuthState: (state: AuthState) => void
  ): void
}
```

---

## 📝 Types & Interfaces

### Core Types

```typescript
// Auth state interface
interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
}

// User interface (from main types)
interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  updatedAt: string;
}

// Auth context type
interface AuthContextType {
  authState: AuthState;
  login: (token: string, user: User) => void;
  logout: () => void;
  isLoading: boolean;
  checkAuth: () => Promise<boolean>;
  refreshAuth: () => Promise<boolean>;
}

// Provider props
interface AuthProviderProps {
  children: React.ReactNode;
}

// Refresh token response
interface RefreshTokenResponse {
  token: string;
  user: User;
}
```

---

## ✨ Best Practices

### 1. **Performance Optimization**

```typescript
// ✅ DO: Use useCallback for stable references
const login = useCallback((token: string, user: User) => {
  AuthActions.login(token, user, setAuthState, setIsLoading);
}, []);

// ❌ DON'T: Create new functions on every render
const login = (token: string, user: User) => {
  AuthActions.login(token, user, setAuthState, setIsLoading);
};
```

### 2. **Error Handling**

```typescript
// ✅ DO: Handle errors gracefully
try {
  const success = await checkAuth();
  if (!success) {
    console.warn('Authentication check failed');
  }
} catch (error) {
  console.error('Auth error:', error);
  logout();
}

// ❌ DON'T: Ignore errors
await checkAuth(); // No error handling
```

### 3. **Role-based Access**

```typescript
// ✅ DO: Use role hooks for access control
const { canAccess } = useRole();

if (canAccess(['ADMIN'])) {
  return <AdminPanel />;
}

// ❌ DON'T: Direct role checking
if (authState.user?.role === 'ADMIN') {
  return <AdminPanel />;
}
```

### 4. **Token Management**

```typescript
// ✅ DO: Use service methods
const token = AuthLocalStorage.getToken();
if (token) {
  const user = await AuthService.verifyToken(token);
}

// ❌ DON'T: Direct localStorage access
const token = localStorage.getItem('token');
```

---

## 🔍 Troubleshooting

### Common Issues

#### 1. **Infinite Re-renders**

**Symptoms**: Page terus refresh, console menunjukkan re-render berulang

**Solutions**:
- ✅ Pastikan menggunakan `useCallback` untuk functions
- ✅ Gunakan `useRef` untuk stable references
- ✅ Periksa dependency arrays di `useEffect`

```typescript
// ✅ Correct
const checkAuth = useCallback(async () => {
  return AuthActions.checkAuth(setAuthState, setIsLoading);
}, []);

// ❌ Incorrect
const checkAuth = async () => {
  return AuthActions.checkAuth(setAuthState, setIsLoading);
};
```

#### 2. **Token Not Persisting**

**Symptoms**: User logout setelah refresh page

**Solutions**:
- ✅ Periksa localStorage implementation
- ✅ Pastikan `useInitialAuth` berjalan
- ✅ Verify token validation logic

#### 3. **API Calls Without Token**

**Symptoms**: 401 errors pada API calls

**Solutions**:
- ✅ Periksa `useFetchInterceptor` setup
- ✅ Verify `isApiEndpoint` logic
- ✅ Check token format dan validity

#### 4. **Auto-refresh Not Working**

**Symptoms**: Token expired tanpa refresh otomatis

**Solutions**:
- ✅ Periksa `useAutoRefresh` interval
- ✅ Verify refresh token endpoint
- ✅ Check authentication state

---

## 🚀 Migration Guide

### From Monolithic AuthContext

#### Before (Monolithic)
```typescript
// contexts/AuthContext.tsx - 300+ lines
export const AuthProvider = ({ children }) => {
  // All logic in one file
  const [authState, setAuthState] = useState(...);
  
  const login = (token, user) => { /* logic */ };
  const logout = () => { /* logic */ };
  const checkAuth = async () => { /* logic */ };
  // ... more functions
  
  useEffect(() => { /* initial auth */ }, []);
  useEffect(() => { /* auto refresh */ }, []);
  useEffect(() => { /* fetch interceptor */ }, []);
  
  return (
    <AuthContext.Provider value={{...}}>
      {children}
    </AuthContext.Provider>
  );
};
```

#### After (Modular)
```typescript
// contexts/auth/AuthContext.tsx - 80 lines
export const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState(...);
  const [isLoading, setIsLoading] = useState(true);

  // Stable function references
  const login = useCallback((token, user) => {
    AuthActions.login(token, user, setAuthState, setIsLoading);
  }, []);

  const logout = useCallback(() => {
    AuthActions.logout(setAuthState);
  }, []);

  const checkAuth = useCallback(async () => {
    return AuthActions.checkAuth(setAuthState, setIsLoading);
  }, []);

  const refreshAuth = useCallback(async () => {
    return AuthActions.refreshAuth(setAuthState);
  }, []);

  // Modular hooks
  useInitialAuth(checkAuth);
  useAutoRefresh(authState, setAuthState);
  useFetchInterceptor(authState, refreshAuth);

  return (
    <AuthContext.Provider value={{...}}>
      {children}
    </AuthContext.Provider>
  );
};
```

### Migration Steps

1. **Install Dependencies** (if needed)
   ```bash
   pnpm install
   ```

2. **Update Imports**
   ```typescript
   // Before
   import { useAuth } from '../contexts/AuthContext';
   
   // After
   import { useAuth, useRole } from '../contexts/auth';
   ```

3. **Update Role Checking**
   ```typescript
   // Before
   const { authState } = useAuth();
   const isAdmin = authState.user?.role === 'ADMIN';
   
   // After
   const { isAdmin } = useRole();
   ```

4. **Test Application**
   - ✅ Login/logout functionality
   - ✅ Token persistence
   - ✅ Auto-refresh
   - ✅ Role-based access
   - ✅ API authentication

---

## 📊 Performance Metrics

### Before Refactoring
- 📄 **File Size**: 1 file, 350+ lines
- 🔄 **Re-renders**: Frequent due to dependency issues
- 🧪 **Testability**: Low (monolithic structure)
- 🔧 **Maintainability**: Low (mixed responsibilities)

### After Refactoring
- 📄 **File Size**: 10 files, avg 50-80 lines each
- 🔄 **Re-renders**: Optimized with useCallback/useRef
- 🧪 **Testability**: High (isolated components)
- 🔧 **Maintainability**: High (SRP compliance)

---

## 🎯 Future Enhancements

### Planned Features
- [ ] **Multi-factor Authentication (MFA)**
- [ ] **Session Management Dashboard**
- [ ] **Advanced Role Permissions**
- [ ] **Audit Logging**
- [ ] **Token Blacklisting**

### Performance Improvements
- [ ] **Token Caching Strategy**
- [ ] **Background Token Refresh**
- [ ] **Request Deduplication**
- [ ] **Memory Usage Optimization**

---

## 📞 Support

Jika mengalami masalah atau membutuhkan bantuan:

1. **Check Documentation**: Baca troubleshooting guide
2. **Review Code**: Periksa implementation sesuai best practices
3. **Test Isolation**: Test setiap modul secara terpisah
4. **Debug Logs**: Gunakan console.log untuk debugging

---

**Last Updated**: December 2024  
**Version**: 2.0.0  
**Author**: Development Team