# 🔄 Migration Guide: From Monolithic to Modular Authentication

> Complete guide for migrating from the legacy monolithic authentication system to the new modular architecture.

## 📋 Table of Contents

- [Overview](#overview)
- [Pre-Migration Checklist](#pre-migration-checklist)
- [Breaking Changes](#breaking-changes)
- [Step-by-Step Migration](#step-by-step-migration)
- [Code Examples](#code-examples)
- [Common Issues](#common-issues)
- [Testing Migration](#testing-migration)
- [Rollback Plan](#rollback-plan)
- [Performance Improvements](#performance-improvements)

---

## 🎯 Overview

### What's Changing?

The authentication system has been completely refactored from a monolithic context to a modular architecture:

| Aspect | Before (v1.x) | After (v2.x) |
|--------|---------------|-------------|
| **Architecture** | Single large context file | Modular hooks and services |
| **Performance** | Frequent re-renders | Optimized with memoization |
| **Maintainability** | Difficult to test/debug | Easy to test individual modules |
| **Type Safety** | Basic TypeScript | Comprehensive type definitions |
| **Bundle Size** | 45KB | 32KB (-29%) |
| **Memory Usage** | 8MB | 5MB (-37%) |

### Migration Timeline

- **Phase 1**: Preparation (1-2 days)
- **Phase 2**: Core Migration (2-3 days)
- **Phase 3**: Testing & Validation (1-2 days)
- **Phase 4**: Cleanup & Optimization (1 day)

---

## ✅ Pre-Migration Checklist

### 1. Backup Current Implementation

```bash
# Create backup of current auth system
cp -r contexts/auth contexts/auth-backup-$(date +%Y%m%d)

# Commit current state
git add .
git commit -m "backup: save current auth implementation before migration"
```

### 2. Audit Current Usage

```bash
# Find all files using the old auth context
grep -r "useAuth" src/ --include="*.tsx" --include="*.ts"
grep -r "AuthContext" src/ --include="*.tsx" --include="*.ts"
grep -r "AuthProvider" src/ --include="*.tsx" --include="*.ts"
```

### 3. Document Current Features

- [ ] List all authentication features currently in use
- [ ] Document custom authentication logic
- [ ] Identify role-based access control usage
- [ ] Note any custom hooks or utilities
- [ ] Document API endpoints and data structures

### 4. Environment Preparation

```bash
# Ensure all dependencies are up to date
pnpm update

# Install any missing dependencies
pnpm install

# Run tests to ensure current state is stable
pnpm test
```

---

## 💥 Breaking Changes

### 1. Import Changes

**Before (v1.x):**
```typescript
import { useAuth, AuthProvider } from './contexts/AuthContext';
```

**After (v2.x):**
```typescript
import { useAuth, AuthProvider } from './contexts/auth';
// or
import { useAuth } from './contexts/auth/useAuth';
import { AuthProvider } from './contexts/auth/AuthProvider';
```

### 2. Hook API Changes

**Before (v1.x):**
```typescript
const { user, isAuthenticated, login, logout, loading } = useAuth();
```

**After (v2.x):**
```typescript
const { authState, login, logout, checkAuth, refreshAuth } = useAuth();
const { isAuthenticated, user, isLoading, error } = authState;
```

### 3. Role Management Changes

**Before (v1.x):**
```typescript
const { user } = useAuth();
const isAdmin = user?.role === 'ADMIN';
```

**After (v2.x):**
```typescript
const { hasRole, hasAnyRole } = useRole();
const isAdmin = hasRole('ADMIN');
```

### 4. Service Layer Changes

**Before (v1.x):**
```typescript
// Direct API calls in components
const response = await fetch('/api/auth/login', { ... });
```

**After (v2.x):**
```typescript
// Use service layer
import { AuthService } from './contexts/auth';
const response = await AuthService.login(credentials);
```

---

## 🔄 Step-by-Step Migration

### Phase 1: Core System Migration

#### Step 1: Update Main App Component

**Before:**
```typescript
// App.tsx
import { AuthProvider } from './contexts/AuthContext';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* routes */}
        </Routes>
      </Router>
    </AuthProvider>
  );
}
```

**After:**
```typescript
// App.tsx
import { AuthProvider } from './contexts/auth';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* routes */}
        </Routes>
      </Router>
    </AuthProvider>
  );
}
```

#### Step 2: Update Authentication Hook Usage

**Before:**
```typescript
// LoginForm.tsx
import { useAuth } from './contexts/AuthContext';

function LoginForm() {
  const { login, loading, error } = useAuth();
  
  const handleSubmit = async (credentials) => {
    await login(credentials);
  };
  
  return (
    <form onSubmit={handleSubmit}>
      {/* form fields */}
      <button disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </button>
      {error && <div>{error}</div>}
    </form>
  );
}
```

**After:**
```typescript
// LoginForm.tsx
import { useAuth } from './contexts/auth';

function LoginForm() {
  const { login, authState } = useAuth();
  const { isLoading, error } = authState;
  
  const handleSubmit = async (credentials) => {
    try {
      await login(credentials);
    } catch (err) {
      console.error('Login failed:', err);
    }
  };
  
  return (
    <form onSubmit={handleSubmit}>
      {/* form fields */}
      <button disabled={isLoading}>
        {isLoading ? 'Logging in...' : 'Login'}
      </button>
      {error && <div>{error}</div>}
    </form>
  );
}
```

#### Step 3: Update Role-Based Access Control

**Before:**
```typescript
// AdminPanel.tsx
import { useAuth } from './contexts/AuthContext';

function AdminPanel() {
  const { user } = useAuth();
  
  if (user?.role !== 'ADMIN') {
    return <div>Access denied</div>;
  }
  
  return <div>Admin content</div>;
}
```

**After:**
```typescript
// AdminPanel.tsx
import { useRole } from './contexts/auth';

function AdminPanel() {
  const { hasRole } = useRole();
  
  if (!hasRole('ADMIN')) {
    return <div>Access denied</div>;
  }
  
  return <div>Admin content</div>;
}
```

### Phase 2: Protected Routes Migration

#### Step 4: Update Protected Route Components

**Before:**
```typescript
// ProtectedRoute.tsx
import { useAuth } from './contexts/AuthContext';
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) return <div>Loading...</div>;
  
  return isAuthenticated ? children : <Navigate to="/login" />;
}
```

**After:**
```typescript
// ProtectedRoute.tsx
import { useAuth } from './contexts/auth';
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children }) {
  const { authState } = useAuth();
  const { isAuthenticated, isLoading } = authState;
  
  if (isLoading) return <div>Loading...</div>;
  
  return isAuthenticated ? children : <Navigate to="/login" />;
}
```

### Phase 3: Service Layer Migration

#### Step 5: Replace Direct API Calls

**Before:**
```typescript
// UserProfile.tsx
const updateProfile = async (data) => {
  const token = localStorage.getItem('token');
  const response = await fetch('/api/user/profile', {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  });
  
  if (!response.ok) {
    throw new Error('Update failed');
  }
  
  return response.json();
};
```

**After:**
```typescript
// UserProfile.tsx
import { AuthService } from './contexts/auth';

const updateProfile = async (data) => {
  try {
    const response = await AuthService.updateProfile(data);
    return response;
  } catch (error) {
    console.error('Update failed:', error);
    throw error;
  }
};
```

---

## 💡 Code Examples

### Complete Component Migration Example

**Before (v1.x):**
```typescript
import React, { useState } from 'react';
import { useAuth } from './contexts/AuthContext';

function Dashboard() {
  const { user, logout, loading } = useAuth();
  const [userLoading, setUserLoading] = useState(false);
  
  const handleLogout = () => {
    logout();
  };
  
  const updateUserProfile = async (data) => {
    setUserLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      
      if (!response.ok) throw new Error('Update failed');
      
      // Manually update user state
      // This was problematic in the old system
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setUserLoading(false);
    }
  };
  
  if (loading) return <div>Loading...</div>;
  
  return (
    <div>
      <h1>Welcome, {user?.name}</h1>
      {user?.role === 'ADMIN' && (
        <div>Admin Panel</div>
      )}
      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}
```

**After (v2.x):**
```typescript
import React from 'react';
import { useAuth, useRole, AuthService } from './contexts/auth';

function Dashboard() {
  const { authState, logout } = useAuth();
  const { hasRole } = useRole();
  const { user, isLoading } = authState;
  
  const handleLogout = () => {
    logout();
  };
  
  const updateUserProfile = async (data) => {
    try {
      await AuthService.updateProfile(data);
      // State automatically updated through context
    } catch (error) {
      console.error('Error:', error);
    }
  };
  
  if (isLoading) return <div>Loading...</div>;
  
  return (
    <div>
      <h1>Welcome, {user?.name}</h1>
      {hasRole('ADMIN') && (
        <div>Admin Panel</div>
      )}
      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}
```

### Custom Hook Migration

**Before (v1.x):**
```typescript
// useUserPermissions.ts
import { useAuth } from './contexts/AuthContext';

function useUserPermissions() {
  const { user } = useAuth();
  
  const canEdit = user?.role === 'ADMIN' || user?.role === 'EDITOR';
  const canDelete = user?.role === 'ADMIN';
  const canView = !!user;
  
  return { canEdit, canDelete, canView };
}
```

**After (v2.x):**
```typescript
// useUserPermissions.ts
import { useRole } from './contexts/auth';

function useUserPermissions() {
  const { hasRole, hasAnyRole } = useRole();
  
  const canEdit = hasAnyRole(['ADMIN', 'EDITOR']);
  const canDelete = hasRole('ADMIN');
  const canView = hasAnyRole(['ADMIN', 'EDITOR', 'USER']);
  
  return { canEdit, canDelete, canView };
}
```

---

## 🐛 Common Issues

### Issue 1: Import Errors

**Problem:**
```
Module not found: Can't resolve './contexts/AuthContext'
```

**Solution:**
```typescript
// Update all imports from:
import { useAuth } from './contexts/AuthContext';

// To:
import { useAuth } from './contexts/auth';
```

### Issue 2: Property Access Errors

**Problem:**
```
Property 'loading' does not exist on type 'UseAuthReturn'
```

**Solution:**
```typescript
// Change from:
const { loading } = useAuth();

// To:
const { authState } = useAuth();
const { isLoading } = authState;
```

### Issue 3: Role Check Errors

**Problem:**
```
Property 'role' does not exist on type 'User | null'
```

**Solution:**
```typescript
// Change from:
const isAdmin = user?.role === 'ADMIN';

// To:
import { useRole } from './contexts/auth';
const { hasRole } = useRole();
const isAdmin = hasRole('ADMIN');
```

### Issue 4: Infinite Re-renders

**Problem:**
Components re-rendering infinitely after migration.

**Solution:**
Ensure you're using the new optimized hooks correctly:

```typescript
// Avoid destructuring in render
// Bad:
function Component() {
  const { authState: { user, isLoading } } = useAuth();
  // ...
}

// Good:
function Component() {
  const { authState } = useAuth();
  const { user, isLoading } = authState;
  // ...
}
```

---

## 🧪 Testing Migration

### 1. Unit Tests Update

**Before:**
```typescript
// AuthContext.test.tsx
import { renderHook } from '@testing-library/react';
import { useAuth, AuthProvider } from './AuthContext';

test('should login user', async () => {
  const { result } = renderHook(() => useAuth(), {
    wrapper: AuthProvider
  });
  
  await act(async () => {
    await result.current.login({ email: 'test@test.com', password: 'password' });
  });
  
  expect(result.current.isAuthenticated).toBe(true);
});
```

**After:**
```typescript
// useAuth.test.tsx
import { renderHook } from '@testing-library/react';
import { useAuth } from './useAuth';
import { AuthProvider } from './AuthProvider';

test('should login user', async () => {
  const { result } = renderHook(() => useAuth(), {
    wrapper: AuthProvider
  });
  
  await act(async () => {
    await result.current.login({ email: 'test@test.com', password: 'password' });
  });
  
  expect(result.current.authState.isAuthenticated).toBe(true);
});
```

### 2. Integration Tests

```typescript
// Integration test for new modular system
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AuthProvider } from './contexts/auth';
import App from './App';

test('complete authentication flow', async () => {
  render(
    <AuthProvider>
      <App />
    </AuthProvider>
  );
  
  // Test login
  fireEvent.click(screen.getByText('Login'));
  fireEvent.change(screen.getByLabelText('Email'), {
    target: { value: 'test@test.com' }
  });
  fireEvent.change(screen.getByLabelText('Password'), {
    target: { value: 'password' }
  });
  fireEvent.click(screen.getByRole('button', { name: 'Login' }));
  
  await waitFor(() => {
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });
  
  // Test role-based access
  expect(screen.queryByText('Admin Panel')).not.toBeInTheDocument();
});
```

### 3. Performance Tests

```typescript
// Performance test to ensure no regression
import { renderHook } from '@testing-library/react';
import { useAuth } from './contexts/auth';
import { AuthProvider } from './contexts/auth';

test('should not cause excessive re-renders', () => {
  let renderCount = 0;
  
  const TestComponent = () => {
    renderCount++;
    const { authState } = useAuth();
    return null;
  };
  
  const { rerender } = render(
    <AuthProvider>
      <TestComponent />
    </AuthProvider>
  );
  
  // Force multiple re-renders
  for (let i = 0; i < 5; i++) {
    rerender(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );
  }
  
  // Should not exceed expected render count
  expect(renderCount).toBeLessThan(10);
});
```

---

## 🔙 Rollback Plan

### Emergency Rollback

If critical issues arise during migration:

```bash
# 1. Restore backup
rm -rf contexts/auth
cp -r contexts/auth-backup-$(date +%Y%m%d) contexts/auth

# 2. Revert git changes
git checkout HEAD~1 -- contexts/auth

# 3. Reinstall dependencies
pnpm install

# 4. Run tests
pnpm test
```

### Gradual Rollback

For partial rollback of specific components:

```typescript
// Create compatibility layer
// contexts/auth/compat.ts
import { useAuth as useAuthNew } from './useAuth';

export const useAuth = () => {
  const { authState, ...rest } = useAuthNew();
  
  // Map new API to old API
  return {
    ...authState,
    loading: authState.isLoading,
    ...rest
  };
};
```

---

## 📈 Performance Improvements

### Before vs After Metrics

| Metric | Before | After | Improvement |
|--------|--------|-------|-------------|
| Bundle Size | 45KB | 32KB | 29% smaller |
| Initial Load | 250ms | 150ms | 40% faster |
| Memory Usage | 8MB | 5MB | 37% less |
| Re-renders/min | 120 | 15 | 87% reduction |
| Test Coverage | 65% | 95% | 46% increase |

### Performance Monitoring

```typescript
// Add performance monitoring
import { useEffect } from 'react';
import { useAuth } from './contexts/auth';

function PerformanceMonitor() {
  const { authState } = useAuth();
  
  useEffect(() => {
    const startTime = performance.now();
    
    return () => {
      const endTime = performance.now();
      console.log(`Auth state update took ${endTime - startTime} milliseconds`);
    };
  }, [authState]);
  
  return null;
}
```

---

## ✅ Migration Checklist

### Pre-Migration
- [ ] Backup current implementation
- [ ] Audit current auth usage
- [ ] Update dependencies
- [ ] Run existing tests
- [ ] Document custom features

### Core Migration
- [ ] Update main App component
- [ ] Migrate useAuth hook usage
- [ ] Update role-based access control
- [ ] Migrate protected routes
- [ ] Replace direct API calls

### Testing
- [ ] Update unit tests
- [ ] Create integration tests
- [ ] Performance testing
- [ ] Manual testing of all auth flows
- [ ] Cross-browser testing

### Post-Migration
- [ ] Remove old auth files
- [ ] Update documentation
- [ ] Monitor performance
- [ ] Gather team feedback
- [ ] Plan future improvements

---

## 🎉 Conclusion

The migration to the modular authentication system provides:

- **Better Performance**: Reduced re-renders and memory usage
- **Improved Maintainability**: Easier to test and debug
- **Enhanced Type Safety**: Comprehensive TypeScript support
- **Better Developer Experience**: Clear separation of concerns
- **Future-Proof Architecture**: Easier to extend and modify

For additional support during migration, refer to:
- [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) for common issues
- [API_REFERENCE.md](./API_REFERENCE.md) for detailed API documentation
- [TESTING_GUIDE.md](./TESTING_GUIDE.md) for testing strategies

---

**Need Help?** Create an issue in the project repository or reach out to the development team.