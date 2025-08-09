# API Reference - Modular Authentication System

## 📋 Table of Contents

1. [Quick Start](#quick-start)
2. [Core Components](#core-components)
3. [Hooks API](#hooks-api)
4. [Services API](#services-api)
5. [Types Reference](#types-reference)
6. [Error Handling](#error-handling)
7. [Examples](#examples)

---

## 🚀 Quick Start

### Installation

```typescript
// Import the auth provider
import { AuthProvider } from './contexts/auth';

// Wrap your app
function App() {
  return (
    <AuthProvider>
      <YourAppComponents />
    </AuthProvider>
  );
}
```

### Basic Usage

```typescript
import { useAuth, useRole } from './contexts/auth';

function LoginComponent() {
  const { login, authState, isLoading } = useAuth();
  const { isAdmin } = useRole();

  const handleLogin = async () => {
    // Login logic here
    login(token, userData);
  };

  if (isLoading) return <div>Loading...</div>;
  if (authState.isAuthenticated && isAdmin()) {
    return <AdminDashboard />;
  }
  
  return <LoginForm onLogin={handleLogin} />;
}
```

---

## 🧩 Core Components

### AuthProvider

**Description**: Root provider yang mengelola semua state autentikasi.

```typescript
interface AuthProviderProps {
  children: React.ReactNode;
}

function AuthProvider({ children }: AuthProviderProps): JSX.Element
```

**Features**:
- ✅ Automatic token validation
- ✅ Auto-refresh token setiap 20 menit
- ✅ Fetch interceptor untuk API calls
- ✅ Persistent authentication state

**Example**:
```typescript
import { AuthProvider } from './contexts/auth';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/login" element={<Login />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
```

---

## 🎣 Hooks API

### useAuth

**Description**: Hook utama untuk mengakses authentication state dan methods.

```typescript
function useAuth(): AuthContextType

interface AuthContextType {
  authState: AuthState;
  login: (token: string, user: User) => void;
  logout: () => void;
  isLoading: boolean;
  checkAuth: () => Promise<boolean>;
  refreshAuth: () => Promise<boolean>;
}
```

**Methods**:

#### `login(token: string, user: User): void`
Melakukan login user dengan token dan data user.

```typescript
const { login } = useAuth();

// Login user
login('jwt-token-here', {
  id: 1,
  name: 'John Doe',
  email: 'john@example.com',
  role: 'ADMIN',
  createdAt: '2024-01-01',
  updatedAt: '2024-01-01'
});
```

#### `logout(): void`
Melakukan logout user dan membersihkan semua data autentikasi.

```typescript
const { logout } = useAuth();

// Logout user
logout();
```

#### `checkAuth(): Promise<boolean>`
Memeriksa validitas token dan memperbarui state autentikasi.

```typescript
const { checkAuth } = useAuth();

// Check authentication
const isValid = await checkAuth();
if (isValid) {
  console.log('User is authenticated');
} else {
  console.log('User is not authenticated');
}
```

#### `refreshAuth(): Promise<boolean>`
Memperbarui token autentikasi menggunakan refresh token.

```typescript
const { refreshAuth } = useAuth();

// Refresh authentication
const refreshed = await refreshAuth();
if (refreshed) {
  console.log('Token refreshed successfully');
} else {
  console.log('Failed to refresh token');
}
```

**Properties**:

#### `authState: AuthState`
State autentikasi saat ini.

```typescript
const { authState } = useAuth();

console.log('Is authenticated:', authState.isAuthenticated);
console.log('Current user:', authState.user);
console.log('Current token:', authState.token);
```

#### `isLoading: boolean`
Status loading untuk operasi autentikasi.

```typescript
const { isLoading } = useAuth();

if (isLoading) {
  return <LoadingSpinner />;
}
```

### useRole

**Description**: Hook untuk mengelola role-based access control.

```typescript
function useRole(): RoleHookReturn

interface RoleHookReturn {
  hasRole: (role: string) => boolean;
  isAdmin: () => boolean;
  isOperator: () => boolean;
  canAccess: (requiredRoles: string[]) => boolean;
}
```

**Methods**:

#### `hasRole(role: string): boolean`
Memeriksa apakah user memiliki role tertentu.

```typescript
const { hasRole } = useRole();

if (hasRole('ADMIN')) {
  return <AdminPanel />;
}

if (hasRole('OPERATOR')) {
  return <OperatorPanel />;
}
```

#### `isAdmin(): boolean`
Memeriksa apakah user adalah admin.

```typescript
const { isAdmin } = useRole();

if (isAdmin()) {
  return (
    <div>
      <h1>Admin Dashboard</h1>
      <UserManagement />
      <SystemSettings />
    </div>
  );
}
```

#### `isOperator(): boolean`
Memeriksa apakah user adalah operator.

```typescript
const { isOperator } = useRole();

if (isOperator()) {
  return (
    <div>
      <h1>Operator Dashboard</h1>
      <TicketManagement />
    </div>
  );
}
```

#### `canAccess(requiredRoles: string[]): boolean`
Memeriksa apakah user memiliki salah satu dari role yang diperlukan.

```typescript
const { canAccess } = useRole();

// Allow access for admin or operator
if (canAccess(['ADMIN', 'OPERATOR'])) {
  return <ManagementPanel />;
}

// Allow access for multiple roles
if (canAccess(['ADMIN', 'MANAGER', 'SUPERVISOR'])) {
  return <ReportsPanel />;
}
```

---

## 🔧 Services API

### AuthService

**Description**: Service untuk mengelola API calls terkait autentikasi.

```typescript
class AuthService {
  static async verifyToken(token: string): Promise<User | null>;
  static async refreshToken(token: string): Promise<RefreshTokenResponse | null>;
  static createAuthHeader(token: string): Record<string, string>;
  static isApiEndpoint(url: string): boolean;
}
```

#### `verifyToken(token: string): Promise<User | null>`
Memverifikasi validitas token dengan server.

```typescript
import { AuthService } from './contexts/auth';

const user = await AuthService.verifyToken('jwt-token-here');
if (user) {
  console.log('Token valid, user:', user);
} else {
  console.log('Token invalid or expired');
}
```

#### `refreshToken(token: string): Promise<RefreshTokenResponse | null>`
Memperbarui token menggunakan refresh token.

```typescript
const refreshResult = await AuthService.refreshToken('current-token');
if (refreshResult) {
  console.log('New token:', refreshResult.token);
  console.log('Updated user:', refreshResult.user);
} else {
  console.log('Failed to refresh token');
}
```

#### `createAuthHeader(token: string): Record<string, string>`
Membuat header authorization untuk API requests.

```typescript
const headers = AuthService.createAuthHeader('jwt-token-here');
// Result: { 'Authorization': 'Bearer jwt-token-here' }

// Use with fetch
fetch('/api/protected-endpoint', {
  method: 'GET',
  headers: {
    ...headers,
    'Content-Type': 'application/json'
  }
});
```

#### `isApiEndpoint(url: string): boolean`
Memeriksa apakah URL adalah endpoint API yang memerlukan authentication.

```typescript
const isApi1 = AuthService.isApiEndpoint('http://localhost:3001/api/users');
// Result: true

const isApi2 = AuthService.isApiEndpoint('https://external-site.com/image.jpg');
// Result: false

const isApi3 = AuthService.isApiEndpoint('/api/tickets');
// Result: true
```

### AuthLocalStorage

**Description**: Utility untuk mengelola data autentikasi di localStorage.

```typescript
class AuthLocalStorage {
  // Token management
  static saveToken(token: string): void;
  static getToken(): string | null;
  static removeToken(): void;
  
  // User data management
  static saveUser(user: User): void;
  static getUser(): User | null;
  static removeUser(): void;
  
  // Clear all auth data
  static clearAll(): void;
}
```

#### Token Management

```typescript
import { AuthLocalStorage } from './contexts/auth';

// Save token
AuthLocalStorage.saveToken('jwt-token-here');

// Get token
const token = AuthLocalStorage.getToken();
if (token) {
  console.log('Token found:', token);
} else {
  console.log('No token found');
}

// Remove token
AuthLocalStorage.removeToken();
```

#### User Data Management

```typescript
// Save user data
const userData = {
  id: 1,
  name: 'John Doe',
  email: 'john@example.com',
  role: 'ADMIN',
  createdAt: '2024-01-01',
  updatedAt: '2024-01-01'
};
AuthLocalStorage.saveUser(userData);

// Get user data
const user = AuthLocalStorage.getUser();
if (user) {
  console.log('User found:', user);
} else {
  console.log('No user data found');
}

// Remove user data
AuthLocalStorage.removeUser();
```

#### Clear All Data

```typescript
// Clear all authentication data
AuthLocalStorage.clearAll();
console.log('All auth data cleared');
```

### AuthActions

**Description**: Actions untuk mengelola operasi autentikasi dengan state management.

```typescript
class AuthActions {
  static login(
    token: string, 
    user: User, 
    setAuthState: (state: AuthState) => void,
    setIsLoading: (loading: boolean) => void
  ): void;
  
  static logout(setAuthState: (state: AuthState) => void): void;
  
  static async checkAuth(
    setAuthState: (state: AuthState) => void,
    setIsLoading: (loading: boolean) => void
  ): Promise<boolean>;
  
  static async refreshAuth(
    setAuthState: (state: AuthState) => void
  ): Promise<boolean>;
  
  static handleSessionExpired(
    setAuthState: (state: AuthState) => void
  ): void;
}
```

> **Note**: AuthActions biasanya digunakan secara internal oleh hooks dan tidak perlu dipanggil langsung dari components.

---

## 📝 Types Reference

### AuthState

```typescript
interface AuthState {
  isAuthenticated: boolean;  // Status autentikasi user
  user: User | null;         // Data user yang sedang login
  token: string | null;      // JWT token untuk authentication
}
```

### User

```typescript
interface User {
  id: number;          // Unique identifier
  name: string;        // Nama lengkap user
  email: string;       // Email address
  role: string;        // Role user (ADMIN, OPERATOR, USER)
  createdAt: string;   // Tanggal pembuatan akun
  updatedAt: string;   // Tanggal update terakhir
}
```

### AuthContextType

```typescript
interface AuthContextType {
  authState: AuthState;                           // Current auth state
  login: (token: string, user: User) => void;     // Login function
  logout: () => void;                             // Logout function
  isLoading: boolean;                             // Loading state
  checkAuth: () => Promise<boolean>;              // Check auth function
  refreshAuth: () => Promise<boolean>;            // Refresh auth function
}
```

### RefreshTokenResponse

```typescript
interface RefreshTokenResponse {
  token: string;  // New JWT token
  user: User;     // Updated user data
}
```

### RoleHookReturn

```typescript
interface RoleHookReturn {
  hasRole: (role: string) => boolean;              // Check specific role
  isAdmin: () => boolean;                          // Check admin role
  isOperator: () => boolean;                       // Check operator role
  canAccess: (requiredRoles: string[]) => boolean; // Check multiple roles
}
```

---

## ⚠️ Error Handling

### Common Error Scenarios

#### 1. Token Expired

```typescript
const { refreshAuth, logout } = useAuth();

try {
  const refreshed = await refreshAuth();
  if (!refreshed) {
    // Refresh failed, logout user
    logout();
    // Redirect to login
    navigate('/login');
  }
} catch (error) {
  console.error('Refresh error:', error);
  logout();
}
```

#### 2. Network Errors

```typescript
const { checkAuth } = useAuth();

try {
  await checkAuth();
} catch (error) {
  if (error instanceof TypeError && error.message.includes('fetch')) {
    console.error('Network error:', error);
    // Show network error message
  } else {
    console.error('Auth error:', error);
    // Handle other auth errors
  }
}
```

#### 3. Invalid Token Format

```typescript
import { AuthService } from './contexts/auth';

try {
  const user = await AuthService.verifyToken(token);
  if (!user) {
    throw new Error('Invalid token');
  }
} catch (error) {
  console.error('Token verification failed:', error);
  // Clear invalid token
  AuthLocalStorage.removeToken();
}
```

### Error Types

```typescript
// Custom error types
type AuthError = 
  | 'TOKEN_EXPIRED'
  | 'TOKEN_INVALID'
  | 'NETWORK_ERROR'
  | 'UNAUTHORIZED'
  | 'REFRESH_FAILED';

// Error handling utility
function handleAuthError(error: AuthError, logout: () => void) {
  switch (error) {
    case 'TOKEN_EXPIRED':
    case 'TOKEN_INVALID':
    case 'REFRESH_FAILED':
      logout();
      break;
    case 'NETWORK_ERROR':
      // Show retry option
      break;
    case 'UNAUTHORIZED':
      // Show access denied message
      break;
  }
}
```

---

## 💡 Examples

### Protected Route Component

```typescript
import { useAuth, useRole } from './contexts/auth';
import { Navigate } from 'react-router-dom';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: string[];
}

function ProtectedRoute({ children, requiredRoles }: ProtectedRouteProps) {
  const { authState, isLoading } = useAuth();
  const { canAccess } = useRole();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!authState.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRoles && !canAccess(requiredRoles)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
}

// Usage
<ProtectedRoute requiredRoles={['ADMIN']}>
  <AdminDashboard />
</ProtectedRoute>
```

### Login Form Component

```typescript
import { useState } from 'react';
import { useAuth } from './contexts/auth';
import { useNavigate } from 'react-router-dom';

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Call your login API
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (response.ok) {
        const { token, user } = await response.json();
        login(token, user);
        navigate('/dashboard');
      } else {
        throw new Error('Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      alert('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        required
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        required
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
}
```

### Role-based Navigation

```typescript
import { useAuth, useRole } from './contexts/auth';

function Navigation() {
  const { authState, logout } = useAuth();
  const { isAdmin, isOperator } = useRole();

  if (!authState.isAuthenticated) {
    return null;
  }

  return (
    <nav>
      <ul>
        <li><a href="/dashboard">Dashboard</a></li>
        
        {(isAdmin() || isOperator()) && (
          <li><a href="/tickets">Tickets</a></li>
        )}
        
        {isAdmin() && (
          <>
            <li><a href="/users">User Management</a></li>
            <li><a href="/settings">Settings</a></li>
          </>
        )}
        
        <li>
          <button onClick={logout}>Logout</button>
        </li>
      </ul>
    </nav>
  );
}
```

### Custom API Hook with Authentication

```typescript
import { useState, useEffect } from 'react';
import { useAuth } from './contexts/auth';

function useApiData<T>(endpoint: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { authState } = useAuth();

  useEffect(() => {
    if (!authState.isAuthenticated) {
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Token akan otomatis ditambahkan oleh fetch interceptor
        const response = await fetch(endpoint);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [endpoint, authState.isAuthenticated]);

  return { data, loading, error };
}

// Usage
function UserList() {
  const { data: users, loading, error } = useApiData<User[]>('/api/users');

  if (loading) return <div>Loading users...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!users) return <div>No users found</div>;

  return (
    <ul>
      {users.map(user => (
        <li key={user.id}>{user.name} - {user.role}</li>
      ))}
    </ul>
  );
}
```

---

**Last Updated**: December 2024  
**Version**: 2.0.0  
**Compatibility**: React 18+, TypeScript 4.5+