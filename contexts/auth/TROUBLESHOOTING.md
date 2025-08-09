# Troubleshooting Guide - Modular Authentication System

## 📋 Table of Contents

1. [Common Issues](#common-issues)
2. [Performance Problems](#performance-problems)
3. [Security Issues](#security-issues)
4. [Development Issues](#development-issues)
5. [Production Issues](#production-issues)
6. [Debugging Tools](#debugging-tools)
7. [Error Codes Reference](#error-codes-reference)
8. [FAQ](#faq)

---

## 🚨 Common Issues

### 1. Infinite Page Refresh/Re-render

**Symptoms**:
- Page keeps refreshing automatically
- High CPU usage in browser
- Console shows repeated component renders
- Network tab shows excessive API calls

**Root Causes**:
```typescript
// ❌ BAD: Functions recreated on every render
const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState(initialState);
  
  // These functions are recreated on every render
  const login = async (credentials) => { /* ... */ };
  const logout = () => { /* ... */ };
  
  return (
    <AuthContext.Provider value={{ authState, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// ❌ BAD: useEffect with changing dependencies
useEffect(() => {
  checkAuth(); // checkAuth changes on every render
}, [checkAuth]);
```

**Solutions**:
```typescript
// ✅ GOOD: Memoized functions
const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState(initialState);
  
  const login = useCallback(async (credentials) => {
    // Implementation
  }, []);
  
  const logout = useCallback(() => {
    // Implementation
  }, []);
  
  const contextValue = useMemo(() => ({
    authState,
    login,
    logout
  }), [authState, login, logout]);
  
  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// ✅ GOOD: useRef for stable references
const useInitialAuth = (checkAuth) => {
  const checkAuthRef = useRef(checkAuth);
  checkAuthRef.current = checkAuth;
  
  useEffect(() => {
    checkAuthRef.current();
  }, []); // Empty dependency array
};
```

**Debug Steps**:
```bash
# 1. Check React DevTools Profiler
# Look for components rendering frequently

# 2. Add debug logs
console.log('AuthProvider render', Date.now());

# 3. Check useEffect dependencies
# Use eslint-plugin-react-hooks
npm install --save-dev eslint-plugin-react-hooks
```

### 2. Token Refresh Loops

**Symptoms**:
- Continuous refresh token requests
- 401 errors followed by immediate retry
- User gets logged out unexpectedly

**Root Causes**:
```typescript
// ❌ BAD: Refresh triggered by its own result
const useFetchInterceptor = () => {
  useEffect(() => {
    const originalFetch = window.fetch;
    
    window.fetch = async (input, init) => {
      const response = await originalFetch(input, init);
      
      if (response.status === 401) {
        await refreshAuth(); // This might trigger another 401
        return originalFetch(input, init); // Retry without checking if refresh succeeded
      }
      
      return response;
    };
  }, [refreshAuth]); // refreshAuth changes, causing re-setup
};
```

**Solutions**:
```typescript
// ✅ GOOD: Proper refresh handling
const useFetchInterceptor = () => {
  const authStateRef = useRef(authState);
  const refreshAuthRef = useRef(refreshAuth);
  const isRefreshingRef = useRef(false);
  
  useEffect(() => {
    authStateRef.current = authState;
    refreshAuthRef.current = refreshAuth;
  });
  
  useEffect(() => {
    const originalFetch = window.fetch;
    
    window.fetch = async (input, init) => {
      const response = await originalFetch(input, init);
      
      if (response.status === 401 && !isRefreshingRef.current) {
        isRefreshingRef.current = true;
        
        try {
          const refreshSuccess = await refreshAuthRef.current();
          
          if (refreshSuccess) {
            // Retry with new token
            const newHeaders = {
              ...init?.headers,
              Authorization: `Bearer ${authStateRef.current.token}`
            };
            return originalFetch(input, { ...init, headers: newHeaders });
          }
        } finally {
          isRefreshingRef.current = false;
        }
      }
      
      return response;
    };
    
    return () => {
      window.fetch = originalFetch;
    };
  }, []); // Empty dependency array
};
```

### 3. Memory Leaks

**Symptoms**:
- Increasing memory usage over time
- Browser becomes slow
- "Maximum call stack exceeded" errors

**Root Causes**:
```typescript
// ❌ BAD: Event listeners not cleaned up
useEffect(() => {
  const handleStorageChange = (e) => {
    if (e.key === 'auth_token') {
      // Handle token change
    }
  };
  
  window.addEventListener('storage', handleStorageChange);
  // Missing cleanup!
}, []);

// ❌ BAD: Intervals not cleared
useEffect(() => {
  const interval = setInterval(() => {
    refreshToken();
  }, 5 * 60 * 1000);
  // Missing cleanup!
}, []);
```

**Solutions**:
```typescript
// ✅ GOOD: Proper cleanup
useEffect(() => {
  const handleStorageChange = (e) => {
    if (e.key === 'auth_token') {
      // Handle token change
    }
  };
  
  window.addEventListener('storage', handleStorageChange);
  
  return () => {
    window.removeEventListener('storage', handleStorageChange);
  };
}, []);

// ✅ GOOD: Clear intervals
useEffect(() => {
  const interval = setInterval(() => {
    refreshToken();
  }, 5 * 60 * 1000);
  
  return () => {
    clearInterval(interval);
  };
}, []);
```

### 4. CORS Issues

**Symptoms**:
- "Access to fetch blocked by CORS policy"
- Authentication requests failing
- Preflight OPTIONS requests failing

**Root Causes**:
```typescript
// ❌ BAD: Incorrect CORS configuration
app.use(cors({
  origin: '*', // Too permissive
  credentials: false // Should be true for auth
}));
```

**Solutions**:
```typescript
// ✅ GOOD: Proper CORS configuration
app.use(cors({
  origin: [
    'http://localhost:3000', // Development
    'https://yourdomain.com' // Production
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['Authorization']
}));

// Handle preflight requests
app.options('*', cors());
```

---

## ⚡ Performance Problems

### 1. Slow Authentication Checks

**Symptoms**:
- Long loading times on protected routes
- Delayed user feedback
- High server response times

**Diagnosis**:
```typescript
// Add performance monitoring
const useAuthPerformance = () => {
  const checkAuth = useCallback(async () => {
    const start = performance.now();
    
    try {
      const result = await AuthService.checkAuth();
      const duration = performance.now() - start;
      
      console.log(`Auth check took ${duration}ms`);
      
      if (duration > 1000) {
        console.warn('Slow auth check detected');
      }
      
      return result;
    } catch (error) {
      const duration = performance.now() - start;
      console.error(`Auth check failed after ${duration}ms`, error);
      throw error;
    }
  }, []);
  
  return { checkAuth };
};
```

**Solutions**:
```typescript
// ✅ Implement caching
class AuthService {
  private static cache = new Map();
  private static cacheTimeout = 5 * 60 * 1000; // 5 minutes
  
  static async checkAuth(): Promise<AuthResponse> {
    const cacheKey = 'auth_check';
    const cached = this.cache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data;
    }
    
    const response = await fetch('/api/auth/me');
    const data = await response.json();
    
    this.cache.set(cacheKey, {
      data,
      timestamp: Date.now()
    });
    
    return data;
  }
  
  static clearCache() {
    this.cache.clear();
  }
}

// ✅ Implement request deduplication
class RequestDeduplicator {
  private static pendingRequests = new Map();
  
  static async deduplicate<T>(key: string, requestFn: () => Promise<T>): Promise<T> {
    if (this.pendingRequests.has(key)) {
      return this.pendingRequests.get(key);
    }
    
    const promise = requestFn();
    this.pendingRequests.set(key, promise);
    
    try {
      const result = await promise;
      return result;
    } finally {
      this.pendingRequests.delete(key);
    }
  }
}
```

### 2. Large Bundle Size

**Diagnosis**:
```bash
# Analyze bundle size
npx webpack-bundle-analyzer build/static/js/*.js

# Check for duplicate dependencies
npx duplicate-package-checker-webpack-plugin
```

**Solutions**:
```typescript
// ✅ Code splitting
const AuthProvider = lazy(() => import('./contexts/auth/AuthProvider'));
const AdminPanel = lazy(() => import('./components/AdminPanel'));

// ✅ Tree shaking
// Import only what you need
import { debounce } from 'lodash/debounce'; // Instead of entire lodash

// ✅ Dynamic imports
const loadAuthModule = async () => {
  const { AuthService } = await import('./services/AuthService');
  return AuthService;
};
```

---

## 🔒 Security Issues

### 1. Token Storage Vulnerabilities

**Symptoms**:
- XSS attacks stealing tokens
- Tokens persisting after logout
- Tokens accessible via browser dev tools

**Secure Implementation**:
```typescript
// ✅ Secure token storage
class SecureAuthStorage {
  private static readonly TOKEN_KEY = 'auth_token';
  private static readonly REFRESH_KEY = 'refresh_token';
  
  // Use httpOnly cookies for sensitive tokens (backend implementation)
  static setTokens(accessToken: string, refreshToken: string) {
    // Store access token in memory (more secure)
    this.memoryStorage.set('accessToken', accessToken);
    
    // Store refresh token in httpOnly cookie (backend sets this)
    // localStorage only for non-sensitive data
    localStorage.setItem('user_preferences', JSON.stringify({
      theme: 'dark',
      language: 'id'
    }));
  }
  
  static getAccessToken(): string | null {
    return this.memoryStorage.get('accessToken');
  }
  
  static clearTokens() {
    this.memoryStorage.clear();
    localStorage.removeItem('user_preferences');
    // Backend should clear httpOnly cookies
  }
  
  private static memoryStorage = new Map();
}

// ✅ Backend: Set httpOnly cookies
app.post('/api/auth/login', async (req, res) => {
  // ... authentication logic
  
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });
  
  res.json({
    accessToken, // Send in response body
    user
  });
});
```

### 2. JWT Security Issues

**Common Vulnerabilities**:
```typescript
// ❌ BAD: Weak JWT configuration
const token = jwt.sign(
  { userId: user.id },
  'weak-secret', // Weak secret
  { expiresIn: '30d' } // Too long expiration
);

// ❌ BAD: No algorithm specification
const decoded = jwt.verify(token, secret); // Vulnerable to algorithm confusion
```

**Secure Implementation**:
```typescript
// ✅ GOOD: Strong JWT configuration
const generateTokens = (user: User) => {
  const accessToken = jwt.sign(
    {
      userId: user.id,
      email: user.email,
      role: user.role,
      iat: Math.floor(Date.now() / 1000),
      jti: crypto.randomUUID() // Unique token ID
    },
    process.env.JWT_SECRET!, // Strong secret from environment
    {
      expiresIn: '15m', // Short expiration
      issuer: 'your-app-name',
      audience: 'your-app-users',
      algorithm: 'HS256'
    }
  );
  
  const refreshToken = jwt.sign(
    {
      userId: user.id,
      type: 'refresh',
      jti: crypto.randomUUID()
    },
    process.env.JWT_REFRESH_SECRET!,
    {
      expiresIn: '7d',
      issuer: 'your-app-name',
      audience: 'your-app-users',
      algorithm: 'HS256'
    }
  );
  
  return { accessToken, refreshToken };
};

// ✅ GOOD: Secure verification
const verifyToken = (token: string) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET!, {
      algorithms: ['HS256'], // Specify allowed algorithms
      issuer: 'your-app-name',
      audience: 'your-app-users'
    });
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error('Token expired');
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new Error('Invalid token');
    }
    throw error;
  }
};
```

---

## 🛠 Development Issues

### 1. TypeScript Errors

**Common Issues**:
```typescript
// ❌ Type errors
const user = useAuth(); // Type 'unknown'
user.email; // Error: Property 'email' does not exist

// ❌ Missing return types
const login = async (credentials) => { // Missing return type
  // Implementation
};
```

**Solutions**:
```typescript
// ✅ Proper typing
interface AuthContextType {
  authState: AuthState;
  login: (credentials: LoginCredentials) => Promise<AuthResponse>;
  logout: () => void;
  checkAuth: () => Promise<boolean>;
}

const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

// ✅ Explicit return types
const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
  try {
    const response = await AuthService.login(credentials);
    return response;
  } catch (error) {
    throw new AuthError('Login failed', error);
  }
};
```

### 2. Testing Issues

**Common Problems**:
```typescript
// ❌ BAD: Testing without proper mocks
test('should login user', async () => {
  render(<LoginForm />); // Real API calls
  // Test will fail without backend
});
```

**Solutions**:
```typescript
// ✅ GOOD: Proper mocking
import { rest } from 'msw';
import { setupServer } from 'msw/node';

const server = setupServer(
  rest.post('/api/auth/login', (req, res, ctx) => {
    return res(
      ctx.json({
        accessToken: 'mock-token',
        user: { id: 1, email: 'test@example.com' }
      })
    );
  })
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

test('should login user', async () => {
  render(
    <AuthProvider>
      <LoginForm />
    </AuthProvider>
  );
  
  // Test implementation
});
```

---

## 🚀 Production Issues

### 1. Database Connection Issues

**Symptoms**:
- "Connection pool exhausted"
- Slow query performance
- Intermittent auth failures

**Diagnosis**:
```sql
-- Check active connections
SELECT 
  count(*) as total_connections,
  count(*) FILTER (WHERE state = 'active') as active_connections,
  count(*) FILTER (WHERE state = 'idle') as idle_connections
FROM pg_stat_activity;

-- Check slow queries
SELECT 
  query,
  mean_exec_time,
  calls,
  total_exec_time
FROM pg_stat_statements 
WHERE query LIKE '%auth%'
ORDER BY mean_exec_time DESC 
LIMIT 10;
```

**Solutions**:
```typescript
// ✅ Connection pooling
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL
    }
  },
  log: ['query', 'error'],
  errorFormat: 'pretty'
});

// ✅ Connection retry logic
class DatabaseService {
  private static retryConnection = async (operation: () => Promise<any>, retries = 3) => {
    for (let i = 0; i < retries; i++) {
      try {
        return await operation();
      } catch (error) {
        if (i === retries - 1) throw error;
        
        const delay = Math.pow(2, i) * 1000; // Exponential backoff
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  };
  
  static async findUser(id: number) {
    return this.retryConnection(() => 
      prisma.user.findUnique({ where: { id } })
    );
  }
}
```

### 2. High Memory Usage

**Diagnosis**:
```bash
# Monitor memory usage
docker stats auth-app

# Check for memory leaks
node --inspect server/index.js
# Open chrome://inspect in Chrome

# Analyze heap dump
node --heapdump server/index.js
```

**Solutions**:
```typescript
// ✅ Memory optimization
class AuthService {
  private static cache = new LRU({ max: 1000, ttl: 5 * 60 * 1000 });
  
  // Clear cache periodically
  private static setupCacheCleanup() {
    setInterval(() => {
      this.cache.clear();
    }, 30 * 60 * 1000); // Every 30 minutes
  }
  
  // Limit concurrent operations
  private static semaphore = new Semaphore(10);
  
  static async processAuth(request: AuthRequest) {
    await this.semaphore.acquire();
    
    try {
      return await this.performAuth(request);
    } finally {
      this.semaphore.release();
    }
  }
}
```

---

## 🔍 Debugging Tools

### 1. React DevTools

```typescript
// Add debug information to components
const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState(initialState);
  
  // Debug info for React DevTools
  useDebugValue(authState.isAuthenticated ? 'Authenticated' : 'Not Authenticated');
  
  return (
    <AuthContext.Provider value={{ authState, setAuthState }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook debugging
const useAuth = () => {
  const context = useContext(AuthContext);
  
  useDebugValue(context ? 'Auth Context Available' : 'Auth Context Missing');
  
  return context;
};
```

### 2. Network Debugging

```typescript
// Network request interceptor for debugging
const createDebugInterceptor = () => {
  const originalFetch = window.fetch;
  
  window.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input.url;
    const method = init?.method || 'GET';
    
    console.group(`🌐 ${method} ${url}`);
    console.log('Request:', { input, init });
    
    const start = performance.now();
    
    try {
      const response = await originalFetch(input, init);
      const duration = performance.now() - start;
      
      console.log(`✅ ${response.status} (${duration.toFixed(2)}ms)`);
      console.log('Response:', response.clone());
      
      return response;
    } catch (error) {
      const duration = performance.now() - start;
      
      console.error(`❌ Error (${duration.toFixed(2)}ms)`, error);
      throw error;
    } finally {
      console.groupEnd();
    }
  };
};

// Enable in development
if (process.env.NODE_ENV === 'development') {
  createDebugInterceptor();
}
```

### 3. Performance Monitoring

```typescript
// Performance monitoring hook
const usePerformanceMonitor = (componentName: string) => {
  const renderCount = useRef(0);
  const lastRenderTime = useRef(Date.now());
  
  useEffect(() => {
    renderCount.current++;
    const now = Date.now();
    const timeSinceLastRender = now - lastRenderTime.current;
    
    console.log(`🔄 ${componentName} render #${renderCount.current} (+${timeSinceLastRender}ms)`);
    
    if (renderCount.current > 10) {
      console.warn(`⚠️ ${componentName} has rendered ${renderCount.current} times`);
    }
    
    lastRenderTime.current = now;
  });
  
  return renderCount.current;
};

// Usage
const AuthProvider = ({ children }) => {
  const renderCount = usePerformanceMonitor('AuthProvider');
  
  // Component implementation
};
```

---

## 📚 Error Codes Reference

### Authentication Errors

| Code | Message | Cause | Solution |
|------|---------|-------|----------|
| AUTH_001 | Invalid credentials | Wrong email/password | Check user input |
| AUTH_002 | Token expired | JWT token expired | Refresh token |
| AUTH_003 | Token invalid | Malformed JWT | Re-authenticate |
| AUTH_004 | User not found | User doesn't exist | Check user ID |
| AUTH_005 | Account locked | Too many failed attempts | Wait or contact admin |
| AUTH_006 | Insufficient permissions | User lacks required role | Check user permissions |
| AUTH_007 | Session expired | Session timeout | Re-authenticate |
| AUTH_008 | Refresh token invalid | Refresh token expired/invalid | Full re-authentication |

### Network Errors

| Code | Message | Cause | Solution |
|------|---------|-------|----------|
| NET_001 | Connection timeout | Network issues | Retry request |
| NET_002 | Server unavailable | Backend down | Check server status |
| NET_003 | Rate limit exceeded | Too many requests | Implement backoff |
| NET_004 | CORS error | CORS misconfiguration | Fix CORS settings |

### Validation Errors

| Code | Message | Cause | Solution |
|------|---------|-------|----------|
| VAL_001 | Email format invalid | Invalid email format | Validate email |
| VAL_002 | Password too weak | Password doesn't meet requirements | Strengthen password |
| VAL_003 | Required field missing | Missing required data | Provide all fields |

---

## ❓ FAQ

### Q: Why does my app keep refreshing after authentication refactoring?

**A**: This is usually caused by dependency loops in React hooks. Check:
1. Functions are wrapped with `useCallback`
2. `useEffect` dependencies are stable
3. Context values are memoized
4. No circular dependencies between hooks

### Q: How do I debug token refresh issues?

**A**: 
1. Check network tab for refresh requests
2. Verify token expiration times
3. Ensure refresh token is valid
4. Check for race conditions
5. Add logging to refresh logic

### Q: What's the best way to handle authentication in tests?

**A**: 
1. Use MSW for API mocking
2. Create test utilities for auth state
3. Mock localStorage/sessionStorage
4. Use React Testing Library with proper providers

### Q: How do I optimize authentication performance?

**A**: 
1. Implement token caching
2. Use request deduplication
3. Optimize database queries
4. Implement proper loading states
5. Use code splitting for auth components

### Q: How do I secure JWT tokens properly?

**A**: 
1. Use httpOnly cookies for refresh tokens
2. Store access tokens in memory
3. Implement proper CORS
4. Use strong secrets
5. Set appropriate expiration times
6. Implement token blacklisting

### Q: What should I do if authentication is slow?

**A**: 
1. Check database query performance
2. Implement caching strategies
3. Optimize network requests
4. Use connection pooling
5. Monitor server resources

---

**Last Updated**: December 2024  
**Version**: 2.0.0  
**Maintained by**: Development Team