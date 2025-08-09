# Testing Guide - Modular Authentication System

## 📋 Table of Contents

1. [Testing Overview](#testing-overview)
2. [Unit Testing](#unit-testing)
3. [Integration Testing](#integration-testing)
4. [E2E Testing](#e2e-testing)
5. [Mock Strategies](#mock-strategies)
6. [Test Utilities](#test-utilities)
7. [Common Test Scenarios](#common-test-scenarios)
8. [Performance Testing](#performance-testing)

---

## 🎯 Testing Overview

### Testing Philosophy

Sistem autentikasi modular memungkinkan testing yang lebih efektif dengan:

- ✅ **Unit Testing**: Test setiap modul secara independen
- ✅ **Integration Testing**: Test interaksi antar modul
- ✅ **Mocking**: Mock dependencies dengan mudah
- ✅ **Isolation**: Test tanpa side effects

### Testing Stack

```json
{
  "testing-library/react": "^13.4.0",
  "testing-library/jest-dom": "^5.16.5",
  "testing-library/user-event": "^14.4.3",
  "jest": "^29.0.0",
  "msw": "^1.3.0"
}
```

---

## 🧪 Unit Testing

### Testing AuthService

```typescript
// __tests__/authService.test.ts
import { AuthService } from '../authService';
import { User } from '../../types';

// Mock fetch globally
global.fetch = jest.fn();

describe('AuthService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('verifyToken', () => {
    it('should return user data for valid token', async () => {
      const mockUser: User = {
        id: 1,
        name: 'John Doe',
        email: 'john@example.com',
        role: 'ADMIN',
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01'
      };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ user: mockUser })
      });

      const result = await AuthService.verifyToken('valid-token');
      
      expect(result).toEqual(mockUser);
      expect(fetch).toHaveBeenCalledWith('/api/auth/me', {
        method: 'GET',
        headers: {
          'Authorization': 'Bearer valid-token',
          'Content-Type': 'application/json'
        }
      });
    });

    it('should return null for invalid token', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 401
      });

      const result = await AuthService.verifyToken('invalid-token');
      
      expect(result).toBeNull();
    });

    it('should handle network errors', async () => {
      (fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await AuthService.verifyToken('token');
      
      expect(result).toBeNull();
    });
  });

  describe('refreshToken', () => {
    it('should return new token and user data', async () => {
      const mockResponse = {
        token: 'new-token',
        user: {
          id: 1,
          name: 'John Doe',
          email: 'john@example.com',
          role: 'ADMIN',
          createdAt: '2024-01-01',
          updatedAt: '2024-01-01'
        }
      };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      });

      const result = await AuthService.refreshToken('old-token');
      
      expect(result).toEqual(mockResponse);
    });
  });

  describe('createAuthHeader', () => {
    it('should create correct authorization header', () => {
      const header = AuthService.createAuthHeader('test-token');
      
      expect(header).toEqual({
        'Authorization': 'Bearer test-token'
      });
    });
  });

  describe('isApiEndpoint', () => {
    it('should identify API endpoints correctly', () => {
      expect(AuthService.isApiEndpoint('/api/users')).toBe(true);
      expect(AuthService.isApiEndpoint('http://localhost:3001/api/tickets')).toBe(true);
      expect(AuthService.isApiEndpoint('/static/image.jpg')).toBe(false);
      expect(AuthService.isApiEndpoint('https://external.com/api/data')).toBe(false);
    });
  });
});
```

### Testing AuthLocalStorage

```typescript
// __tests__/authLocalStorage.test.ts
import { AuthLocalStorage } from '../localStorage';
import { User } from '../../types';

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn()
};

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

describe('AuthLocalStorage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Token Management', () => {
    it('should save token to localStorage', () => {
      AuthLocalStorage.saveToken('test-token');
      
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'auth_token',
        'test-token'
      );
    });

    it('should get token from localStorage', () => {
      localStorageMock.getItem.mockReturnValue('stored-token');
      
      const token = AuthLocalStorage.getToken();
      
      expect(token).toBe('stored-token');
      expect(localStorageMock.getItem).toHaveBeenCalledWith('auth_token');
    });

    it('should return null when no token exists', () => {
      localStorageMock.getItem.mockReturnValue(null);
      
      const token = AuthLocalStorage.getToken();
      
      expect(token).toBeNull();
    });

    it('should remove token from localStorage', () => {
      AuthLocalStorage.removeToken();
      
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('auth_token');
    });
  });

  describe('User Data Management', () => {
    const mockUser: User = {
      id: 1,
      name: 'John Doe',
      email: 'john@example.com',
      role: 'ADMIN',
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01'
    };

    it('should save user data to localStorage', () => {
      AuthLocalStorage.saveUser(mockUser);
      
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'auth_user',
        JSON.stringify(mockUser)
      );
    });

    it('should get user data from localStorage', () => {
      localStorageMock.getItem.mockReturnValue(JSON.stringify(mockUser));
      
      const user = AuthLocalStorage.getUser();
      
      expect(user).toEqual(mockUser);
    });

    it('should handle invalid JSON in localStorage', () => {
      localStorageMock.getItem.mockReturnValue('invalid-json');
      
      const user = AuthLocalStorage.getUser();
      
      expect(user).toBeNull();
    });
  });

  describe('Clear All', () => {
    it('should clear all auth data', () => {
      AuthLocalStorage.clearAll();
      
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('auth_token');
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('auth_user');
    });
  });
});
```

### Testing useRole Hook

```typescript
// __tests__/useRole.test.tsx
import { renderHook } from '@testing-library/react';
import { useRole } from '../useRole';
import { useAuth } from '../AuthContext';

// Mock useAuth
jest.mock('../AuthContext', () => ({
  useAuth: jest.fn()
}));

const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

describe('useRole', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return correct role functions for admin user', () => {
    mockUseAuth.mockReturnValue({
      authState: {
        isAuthenticated: true,
        user: {
          id: 1,
          name: 'Admin User',
          email: 'admin@example.com',
          role: 'ADMIN',
          createdAt: '2024-01-01',
          updatedAt: '2024-01-01'
        },
        token: 'token'
      },
      login: jest.fn(),
      logout: jest.fn(),
      isLoading: false,
      checkAuth: jest.fn(),
      refreshAuth: jest.fn()
    });

    const { result } = renderHook(() => useRole());

    expect(result.current.hasRole('ADMIN')).toBe(true);
    expect(result.current.hasRole('OPERATOR')).toBe(false);
    expect(result.current.isAdmin()).toBe(true);
    expect(result.current.isOperator()).toBe(false);
    expect(result.current.canAccess(['ADMIN', 'OPERATOR'])).toBe(true);
    expect(result.current.canAccess(['OPERATOR', 'USER'])).toBe(false);
  });

  it('should return false for all checks when user is not authenticated', () => {
    mockUseAuth.mockReturnValue({
      authState: {
        isAuthenticated: false,
        user: null,
        token: null
      },
      login: jest.fn(),
      logout: jest.fn(),
      isLoading: false,
      checkAuth: jest.fn(),
      refreshAuth: jest.fn()
    });

    const { result } = renderHook(() => useRole());

    expect(result.current.hasRole('ADMIN')).toBe(false);
    expect(result.current.isAdmin()).toBe(false);
    expect(result.current.isOperator()).toBe(false);
    expect(result.current.canAccess(['ADMIN'])).toBe(false);
  });
});
```

---

## 🔗 Integration Testing

### Testing AuthProvider with Hooks

```typescript
// __tests__/AuthProvider.integration.test.tsx
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth, useRole } from '../index';

// Mock fetch
global.fetch = jest.fn();

// Test component
function TestComponent() {
  const { authState, login, logout, isLoading } = useAuth();
  const { isAdmin } = useRole();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!authState.isAuthenticated) {
    return (
      <div>
        <div>Not authenticated</div>
        <button
          onClick={() => login('test-token', {
            id: 1,
            name: 'Test User',
            email: 'test@example.com',
            role: 'ADMIN',
            createdAt: '2024-01-01',
            updatedAt: '2024-01-01'
          })}
        >
          Login
        </button>
      </div>
    );
  }

  return (
    <div>
      <div>Authenticated as {authState.user?.name}</div>
      {isAdmin() && <div>Admin Panel</div>}
      <button onClick={logout}>Logout</button>
    </div>
  );
}

describe('AuthProvider Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  it('should handle complete authentication flow', async () => {
    const user = userEvent.setup();

    // Mock successful token verification
    (fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        user: {
          id: 1,
          name: 'Test User',
          email: 'test@example.com',
          role: 'ADMIN',
          createdAt: '2024-01-01',
          updatedAt: '2024-01-01'
        }
      })
    });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    // Initially not authenticated
    expect(screen.getByText('Not authenticated')).toBeInTheDocument();

    // Login
    await user.click(screen.getByText('Login'));

    // Should be authenticated
    await waitFor(() => {
      expect(screen.getByText('Authenticated as Test User')).toBeInTheDocument();
    });

    // Should show admin panel
    expect(screen.getByText('Admin Panel')).toBeInTheDocument();

    // Logout
    await user.click(screen.getByText('Logout'));

    // Should be logged out
    await waitFor(() => {
      expect(screen.getByText('Not authenticated')).toBeInTheDocument();
    });
  });

  it('should persist authentication across page reloads', async () => {
    // Set up localStorage with existing auth data
    localStorage.setItem('auth_token', 'existing-token');
    localStorage.setItem('auth_user', JSON.stringify({
      id: 1,
      name: 'Existing User',
      email: 'existing@example.com',
      role: 'OPERATOR',
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01'
    }));

    // Mock successful token verification
    (fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        user: {
          id: 1,
          name: 'Existing User',
          email: 'existing@example.com',
          role: 'OPERATOR',
          createdAt: '2024-01-01',
          updatedAt: '2024-01-01'
        }
      })
    });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    // Should automatically authenticate from localStorage
    await waitFor(() => {
      expect(screen.getByText('Authenticated as Existing User')).toBeInTheDocument();
    });

    // Should not show admin panel (user is OPERATOR)
    expect(screen.queryByText('Admin Panel')).not.toBeInTheDocument();
  });
});
```

### Testing Fetch Interceptor

```typescript
// __tests__/fetchInterceptor.integration.test.tsx
import React, { useEffect, useState } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from '../index';

// Test component that makes API calls
function ApiTestComponent() {
  const { authState, login } = useAuth();
  const [data, setData] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authState.isAuthenticated) {
      // Make API call that should include auth header
      fetch('/api/test')
        .then(response => {
          if (response.ok) {
            return response.text();
          }
          throw new Error('API call failed');
        })
        .then(setData)
        .catch(err => setError(err.message));
    }
  }, [authState.isAuthenticated]);

  if (!authState.isAuthenticated) {
    return (
      <button
        onClick={() => login('test-token', {
          id: 1,
          name: 'Test User',
          email: 'test@example.com',
          role: 'USER',
          createdAt: '2024-01-01',
          updatedAt: '2024-01-01'
        })}
      >
        Login
      </button>
    );
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  if (data) {
    return <div>Data: {data}</div>;
  }

  return <div>Loading...</div>;
}

describe('Fetch Interceptor Integration', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('should add authorization header to API calls', async () => {
    const mockFetch = jest.fn().mockResolvedValue({
      ok: true,
      text: async () => 'API Response'
    });
    global.fetch = mockFetch;

    const user = userEvent.setup();

    render(
      <AuthProvider>
        <ApiTestComponent />
      </AuthProvider>
    );

    // Login to trigger API call
    await user.click(screen.getByText('Login'));

    await waitFor(() => {
      expect(screen.getByText('Data: API Response')).toBeInTheDocument();
    });

    // Verify that fetch was called with authorization header
    expect(mockFetch).toHaveBeenCalledWith('/api/test', expect.objectContaining({
      headers: expect.objectContaining({
        'Authorization': 'Bearer test-token'
      })
    }));
  });

  it('should handle 401 responses with token refresh', async () => {
    let callCount = 0;
    const mockFetch = jest.fn().mockImplementation(() => {
      callCount++;
      if (callCount === 1) {
        // First call returns 401
        return Promise.resolve({
          ok: false,
          status: 401
        });
      } else if (callCount === 2) {
        // Refresh token call
        return Promise.resolve({
          ok: true,
          json: async () => ({
            token: 'new-token',
            user: {
              id: 1,
              name: 'Test User',
              email: 'test@example.com',
              role: 'USER',
              createdAt: '2024-01-01',
              updatedAt: '2024-01-01'
            }
          })
        });
      } else {
        // Retry with new token
        return Promise.resolve({
          ok: true,
          text: async () => 'API Response with new token'
        });
      }
    });
    global.fetch = mockFetch;

    const user = userEvent.setup();

    render(
      <AuthProvider>
        <ApiTestComponent />
      </AuthProvider>
    );

    await user.click(screen.getByText('Login'));

    await waitFor(() => {
      expect(screen.getByText('Data: API Response with new token')).toBeInTheDocument();
    });

    // Should have made 3 calls: original, refresh, retry
    expect(mockFetch).toHaveBeenCalledTimes(3);
  });
});
```

---

## 🎭 E2E Testing

### Cypress E2E Tests

```typescript
// cypress/e2e/auth.cy.ts
describe('Authentication Flow', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should complete full authentication flow', () => {
    // Should redirect to login when not authenticated
    cy.url().should('include', '/login');

    // Login
    cy.get('[data-testid="email-input"]').type('admin@example.com');
    cy.get('[data-testid="password-input"]').type('password123');
    cy.get('[data-testid="login-button"]').click();

    // Should redirect to dashboard after login
    cy.url().should('include', '/dashboard');
    cy.get('[data-testid="user-name"]').should('contain', 'Admin User');

    // Should persist authentication after page reload
    cy.reload();
    cy.url().should('include', '/dashboard');
    cy.get('[data-testid="user-name"]').should('contain', 'Admin User');

    // Logout
    cy.get('[data-testid="logout-button"]').click();
    cy.url().should('include', '/login');
  });

  it('should handle token expiration gracefully', () => {
    // Login first
    cy.login('admin@example.com', 'password123');
    cy.visit('/dashboard');

    // Simulate token expiration by clearing localStorage
    cy.window().then((win) => {
      win.localStorage.removeItem('auth_token');
    });

    // Make an API call that should trigger auth check
    cy.get('[data-testid="refresh-data"]').click();

    // Should redirect to login
    cy.url().should('include', '/login');
  });

  it('should show appropriate content based on user role', () => {
    // Login as admin
    cy.login('admin@example.com', 'password123');
    cy.visit('/dashboard');

    // Should show admin-only content
    cy.get('[data-testid="admin-panel"]').should('be.visible');
    cy.get('[data-testid="user-management"]').should('be.visible');

    // Logout and login as operator
    cy.logout();
    cy.login('operator@example.com', 'password123');
    cy.visit('/dashboard');

    // Should not show admin content
    cy.get('[data-testid="admin-panel"]').should('not.exist');
    cy.get('[data-testid="user-management"]').should('not.exist');

    // Should show operator content
    cy.get('[data-testid="ticket-management"]').should('be.visible');
  });
});

// Custom commands
Cypress.Commands.add('login', (email: string, password: string) => {
  cy.visit('/login');
  cy.get('[data-testid="email-input"]').type(email);
  cy.get('[data-testid="password-input"]').type(password);
  cy.get('[data-testid="login-button"]').click();
  cy.url().should('include', '/dashboard');
});

Cypress.Commands.add('logout', () => {
  cy.get('[data-testid="logout-button"]').click();
  cy.url().should('include', '/login');
});
```

---

## 🎭 Mock Strategies

### MSW (Mock Service Worker) Setup

```typescript
// src/mocks/handlers.ts
import { rest } from 'msw';

export const handlers = [
  // Login endpoint
  rest.post('/api/auth/login', (req, res, ctx) => {
    const { email, password } = req.body as any;
    
    if (email === 'admin@example.com' && password === 'password123') {
      return res(
        ctx.status(200),
        ctx.json({
          token: 'mock-admin-token',
          user: {
            id: 1,
            name: 'Admin User',
            email: 'admin@example.com',
            role: 'ADMIN',
            createdAt: '2024-01-01',
            updatedAt: '2024-01-01'
          }
        })
      );
    }
    
    return res(
      ctx.status(401),
      ctx.json({ message: 'Invalid credentials' })
    );
  }),

  // Token verification
  rest.get('/api/auth/me', (req, res, ctx) => {
    const authHeader = req.headers.get('Authorization');
    
    if (authHeader === 'Bearer mock-admin-token') {
      return res(
        ctx.status(200),
        ctx.json({
          user: {
            id: 1,
            name: 'Admin User',
            email: 'admin@example.com',
            role: 'ADMIN',
            createdAt: '2024-01-01',
            updatedAt: '2024-01-01'
          }
        })
      );
    }
    
    return res(ctx.status(401));
  }),

  // Token refresh
  rest.post('/api/auth/refresh', (req, res, ctx) => {
    const authHeader = req.headers.get('Authorization');
    
    if (authHeader?.includes('mock-admin-token')) {
      return res(
        ctx.status(200),
        ctx.json({
          token: 'mock-refreshed-token',
          user: {
            id: 1,
            name: 'Admin User',
            email: 'admin@example.com',
            role: 'ADMIN',
            createdAt: '2024-01-01',
            updatedAt: '2024-01-01'
          }
        })
      );
    }
    
    return res(ctx.status(401));
  }),

  // Protected API endpoint
  rest.get('/api/users', (req, res, ctx) => {
    const authHeader = req.headers.get('Authorization');
    
    if (!authHeader?.includes('Bearer')) {
      return res(ctx.status(401));
    }
    
    return res(
      ctx.status(200),
      ctx.json([
        {
          id: 1,
          name: 'Admin User',
          email: 'admin@example.com',
          role: 'ADMIN'
        },
        {
          id: 2,
          name: 'Operator User',
          email: 'operator@example.com',
          role: 'OPERATOR'
        }
      ])
    );
  })
];
```

```typescript
// src/mocks/server.ts
import { setupServer } from 'msw/node';
import { handlers } from './handlers';

export const server = setupServer(...handlers);
```

```typescript
// src/setupTests.ts
import '@testing-library/jest-dom';
import { server } from './mocks/server';

// Establish API mocking before all tests
beforeAll(() => server.listen());

// Reset any request handlers that we may add during the tests
afterEach(() => server.resetHandlers());

// Clean up after the tests are finished
afterAll(() => server.close());
```

---

## 🛠️ Test Utilities

### Custom Render with AuthProvider

```typescript
// src/test-utils.tsx
import React, { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { AuthProvider } from './contexts/auth';

const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <AuthProvider>
      {children}
    </AuthProvider>
  );
};

const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllTheProviders, ...options });

export * from '@testing-library/react';
export { customRender as render };
```

### Auth Test Helpers

```typescript
// src/test-helpers/auth.ts
import { User } from '../types';
import { AuthLocalStorage } from '../contexts/auth';

export const mockUsers = {
  admin: {
    id: 1,
    name: 'Admin User',
    email: 'admin@example.com',
    role: 'ADMIN',
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01'
  } as User,
  
  operator: {
    id: 2,
    name: 'Operator User',
    email: 'operator@example.com',
    role: 'OPERATOR',
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01'
  } as User,
  
  user: {
    id: 3,
    name: 'Regular User',
    email: 'user@example.com',
    role: 'USER',
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01'
  } as User
};

export const mockTokens = {
  admin: 'mock-admin-token',
  operator: 'mock-operator-token',
  user: 'mock-user-token'
};

export function setupAuthenticatedUser(userType: keyof typeof mockUsers) {
  const user = mockUsers[userType];
  const token = mockTokens[userType];
  
  AuthLocalStorage.saveToken(token);
  AuthLocalStorage.saveUser(user);
  
  return { user, token };
}

export function clearAuthData() {
  AuthLocalStorage.clearAll();
}

export function mockAuthAPI() {
  const originalFetch = global.fetch;
  
  global.fetch = jest.fn().mockImplementation((url: string, options?: any) => {
    const authHeader = options?.headers?.Authorization;
    
    if (url.includes('/api/auth/me')) {
      if (authHeader === 'Bearer mock-admin-token') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ user: mockUsers.admin })
        });
      }
      return Promise.resolve({ ok: false, status: 401 });
    }
    
    if (url.includes('/api/auth/refresh')) {
      if (authHeader?.includes('mock-')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            token: 'new-mock-token',
            user: mockUsers.admin
          })
        });
      }
      return Promise.resolve({ ok: false, status: 401 });
    }
    
    return originalFetch(url, options);
  });
  
  return () => {
    global.fetch = originalFetch;
  };
}
```

---

## 📋 Common Test Scenarios

### Authentication State Tests

```typescript
// __tests__/scenarios/authState.test.tsx
import { render, screen, waitFor } from '../test-utils';
import { setupAuthenticatedUser, clearAuthData, mockAuthAPI } from '../test-helpers/auth';
import App from '../App';

describe('Authentication State Scenarios', () => {
  let restoreAPI: () => void;
  
  beforeEach(() => {
    restoreAPI = mockAuthAPI();
    clearAuthData();
  });
  
  afterEach(() => {
    restoreAPI();
  });

  it('should show login page when not authenticated', () => {
    render(<App />);
    
    expect(screen.getByText('Login')).toBeInTheDocument();
  });

  it('should show dashboard when authenticated', async () => {
    setupAuthenticatedUser('admin');
    
    render(<App />);
    
    await waitFor(() => {
      expect(screen.getByText('Dashboard')).toBeInTheDocument();
    });
  });

  it('should redirect to login when token is invalid', async () => {
    // Set invalid token
    localStorage.setItem('auth_token', 'invalid-token');
    
    render(<App />);
    
    await waitFor(() => {
      expect(screen.getByText('Login')).toBeInTheDocument();
    });
  });
});
```

### Role-based Access Tests

```typescript
// __tests__/scenarios/roleAccess.test.tsx
import { render, screen } from '../test-utils';
import { setupAuthenticatedUser, clearAuthData } from '../test-helpers/auth';
import AdminPanel from '../components/AdminPanel';
import ProtectedRoute from '../components/ProtectedRoute';

describe('Role-based Access Scenarios', () => {
  beforeEach(() => {
    clearAuthData();
  });

  it('should allow admin access to admin panel', () => {
    setupAuthenticatedUser('admin');
    
    render(
      <ProtectedRoute requiredRoles={['ADMIN']}>
        <AdminPanel />
      </ProtectedRoute>
    );
    
    expect(screen.getByText('Admin Panel')).toBeInTheDocument();
  });

  it('should deny operator access to admin panel', () => {
    setupAuthenticatedUser('operator');
    
    render(
      <ProtectedRoute requiredRoles={['ADMIN']}>
        <AdminPanel />
      </ProtectedRoute>
    );
    
    expect(screen.queryByText('Admin Panel')).not.toBeInTheDocument();
  });

  it('should allow multiple roles access', () => {
    setupAuthenticatedUser('operator');
    
    render(
      <ProtectedRoute requiredRoles={['ADMIN', 'OPERATOR']}>
        <div>Management Panel</div>
      </ProtectedRoute>
    );
    
    expect(screen.getByText('Management Panel')).toBeInTheDocument();
  });
});
```

---

## ⚡ Performance Testing

### Re-render Testing

```typescript
// __tests__/performance/rerender.test.tsx
import React, { useState } from 'react';
import { render } from '../test-utils';
import { useAuth } from '../contexts/auth';

// Component to test re-renders
function RerenderTestComponent() {
  const [count, setCount] = useState(0);
  const { authState } = useAuth();
  
  // Track renders
  const renderCount = React.useRef(0);
  renderCount.current++;
  
  return (
    <div>
      <div data-testid="render-count">{renderCount.current}</div>
      <div data-testid="auth-status">{authState.isAuthenticated ? 'auth' : 'not-auth'}</div>
      <button onClick={() => setCount(c => c + 1)}>Increment: {count}</button>
    </div>
  );
}

describe('Performance - Re-render Tests', () => {
  it('should not cause unnecessary re-renders', () => {
    const { getByTestId, getByText } = render(<RerenderTestComponent />);
    
    // Initial render
    expect(getByTestId('render-count')).toHaveTextContent('1');
    
    // Click button should only cause one re-render
    getByText('Increment: 0').click();
    expect(getByTestId('render-count')).toHaveTextContent('2');
    
    // Auth state shouldn't change, so no additional renders
    expect(getByTestId('auth-status')).toHaveTextContent('not-auth');
  });
});
```

### Memory Leak Testing

```typescript
// __tests__/performance/memoryLeak.test.tsx
import { render, unmountComponentAtNode } from 'react-dom';
import { act } from 'react-dom/test-utils';
import { AuthProvider } from '../contexts/auth';

describe('Performance - Memory Leak Tests', () => {
  let container: HTMLDivElement;
  
  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });
  
  afterEach(() => {
    unmountComponentAtNode(container);
    container.remove();
  });

  it('should cleanup intervals and event listeners on unmount', () => {
    const setIntervalSpy = jest.spyOn(global, 'setInterval');
    const clearIntervalSpy = jest.spyOn(global, 'clearInterval');
    
    act(() => {
      render(
        <AuthProvider>
          <div>Test</div>
        </AuthProvider>,
        container
      );
    });
    
    // Should have set up intervals (auto-refresh)
    expect(setIntervalSpy).toHaveBeenCalled();
    
    act(() => {
      unmountComponentAtNode(container);
    });
    
    // Should have cleaned up intervals
    expect(clearIntervalSpy).toHaveBeenCalled();
    
    setIntervalSpy.mockRestore();
    clearIntervalSpy.mockRestore();
  });
});
```

---

## 🚀 Running Tests

### Test Scripts

```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:e2e": "cypress run",
    "test:e2e:open": "cypress open",
    "test:unit": "jest --testPathPattern=__tests__/.*\\.test\\.(ts|tsx)$",
    "test:integration": "jest --testPathPattern=__tests__/.*\\.integration\\.test\\.(ts|tsx)$"
  }
}
```

### Jest Configuration

```javascript
// jest.config.js
module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
  moduleNameMapping: {
    '^@/(.*)$': '<rootDir>/src/$1'
  },
  collectCoverageFrom: [
    'src/contexts/auth/**/*.{ts,tsx}',
    '!src/contexts/auth/**/*.d.ts',
    '!src/contexts/auth/index.ts'
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  }
};
```

---

**Last Updated**: December 2024  
**Version**: 2.0.0  
**Testing Framework**: Jest + React Testing Library + Cypress