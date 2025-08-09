# Deployment Guide - Modular Authentication System

## 📋 Table of Contents

1. [Pre-deployment Checklist](#pre-deployment-checklist)
2. [Environment Configuration](#environment-configuration)
3. [Security Considerations](#security-considerations)
4. [Performance Optimization](#performance-optimization)
5. [Monitoring & Logging](#monitoring--logging)
6. [Deployment Strategies](#deployment-strategies)
7. [Troubleshooting](#troubleshooting)
8. [Maintenance](#maintenance)

---

## ✅ Pre-deployment Checklist

### Code Quality

- [ ] **All tests passing** (unit, integration, e2e)
- [ ] **Code coverage** ≥ 80%
- [ ] **TypeScript compilation** without errors
- [ ] **Linting** passed (ESLint, Prettier)
- [ ] **Security audit** completed

### Security Review

- [ ] **JWT secret** properly configured
- [ ] **Token expiration** set appropriately
- [ ] **HTTPS** enforced in production
- [ ] **CORS** configured correctly
- [ ] **Rate limiting** implemented
- [ ] **Input validation** on all endpoints

### Performance

- [ ] **Bundle size** optimized
- [ ] **Code splitting** implemented
- [ ] **Lazy loading** for non-critical components
- [ ] **Caching strategies** in place
- [ ] **Database queries** optimized

### Monitoring

- [ ] **Error tracking** configured (Sentry, etc.)
- [ ] **Performance monitoring** setup
- [ ] **Health checks** implemented
- [ ] **Logging** configured
- [ ] **Alerts** setup for critical issues

---

## 🔧 Environment Configuration

### Environment Variables

```bash
# .env.production

# Database
DATABASE_URL="postgresql://user:password@host:port/database"

# JWT Configuration
JWT_SECRET="your-super-secure-jwt-secret-key-here"
JWT_EXPIRES_IN="24h"
JWT_REFRESH_EXPIRES_IN="7d"

# API Configuration
API_BASE_URL="https://api.yourdomain.com"
FRONTEND_URL="https://yourdomain.com"

# Security
CORS_ORIGIN="https://yourdomain.com"
RATE_LIMIT_WINDOW_MS=900000  # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100

# Monitoring
SENTRY_DSN="your-sentry-dsn"
LOG_LEVEL="info"

# Redis (for session management)
REDIS_URL="redis://localhost:6379"

# Email (for notifications)
SMTP_HOST="smtp.yourdomain.com"
SMTP_PORT=587
SMTP_USER="noreply@yourdomain.com"
SMTP_PASS="your-smtp-password"
```

### Frontend Configuration

```typescript
// src/config/production.ts
export const config = {
  api: {
    baseUrl: process.env.REACT_APP_API_BASE_URL || 'https://api.yourdomain.com',
    timeout: 30000,
    retryAttempts: 3
  },
  auth: {
    tokenKey: 'auth_token',
    userKey: 'auth_user',
    refreshInterval: 20 * 60 * 1000, // 20 minutes
    sessionTimeout: 24 * 60 * 60 * 1000 // 24 hours
  },
  monitoring: {
    sentryDsn: process.env.REACT_APP_SENTRY_DSN,
    logLevel: 'error'
  },
  features: {
    enableAutoRefresh: true,
    enableOfflineMode: false,
    enableAnalytics: true
  }
};
```

### Backend Configuration

```typescript
// server/config/production.ts
export const config = {
  port: process.env.PORT || 3001,
  database: {
    url: process.env.DATABASE_URL,
    ssl: true,
    connectionLimit: 20
  },
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d'
  },
  cors: {
    origin: process.env.CORS_ORIGIN?.split(',') || ['https://yourdomain.com'],
    credentials: true
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100')
  },
  security: {
    bcryptRounds: 12,
    maxLoginAttempts: 5,
    lockoutDuration: 15 * 60 * 1000 // 15 minutes
  }
};
```

---

## 🔒 Security Considerations

### JWT Security

```typescript
// server/middleware/auth.ts
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';

// Enhanced JWT verification
export const verifyToken = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Token tidak ditemukan' });
    }
    
    const token = authHeader.substring(7);
    
    // Verify token with additional checks
    const decoded = jwt.verify(token, process.env.JWT_SECRET!, {
      algorithms: ['HS256'], // Specify allowed algorithms
      issuer: 'your-app-name',
      audience: 'your-app-users'
    }) as JwtPayload;
    
    // Check token blacklist (Redis)
    if (await isTokenBlacklisted(token)) {
      return res.status(401).json({ message: 'Token tidak valid' });
    }
    
    req.user = decoded;
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ message: 'Token expired' });
    }
    return res.status(401).json({ message: 'Token tidak valid' });
  }
};

// Rate limiting for auth endpoints
export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  message: 'Terlalu banyak percobaan login, coba lagi nanti',
  standardHeaders: true,
  legacyHeaders: false
});
```

### Input Validation

```typescript
// server/middleware/validation.ts
import { z } from 'zod';
import rateLimit from 'express-rate-limit';

// Enhanced login validation
export const loginSchema = z.object({
  email: z.string()
    .email('Format email tidak valid')
    .max(255, 'Email terlalu panjang')
    .transform(email => email.toLowerCase().trim()),
  password: z.string()
    .min(8, 'Password minimal 8 karakter')
    .max(128, 'Password terlalu panjang')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password harus mengandung huruf besar, kecil, dan angka')
});

// Sanitize and validate input
export const validateLogin = (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = loginSchema.parse(req.body);
    req.body = validatedData;
    next();
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        message: 'Data tidak valid',
        errors: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message
        }))
      });
    }
    next(error);
  }
};
```

### HTTPS Enforcement

```typescript
// server/middleware/security.ts
import helmet from 'helmet';
import compression from 'compression';

export const securityMiddleware = [
  // Helmet for security headers
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'", "https://api.yourdomain.com"]
      }
    },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true
    }
  }),
  
  // Compression
  compression(),
  
  // Force HTTPS in production
  (req: Request, res: Response, next: NextFunction) => {
    if (process.env.NODE_ENV === 'production' && !req.secure && req.get('x-forwarded-proto') !== 'https') {
      return res.redirect(301, `https://${req.get('host')}${req.url}`);
    }
    next();
  }
];
```

---

## ⚡ Performance Optimization

### Frontend Optimization

```typescript
// src/contexts/auth/optimizations.ts
import { useMemo, useCallback } from 'react';

// Memoized auth context value
export const useOptimizedAuthContext = (authState: AuthState, actions: AuthActions) => {
  return useMemo(() => ({
    authState,
    ...actions
  }), [authState, actions]);
};

// Debounced token refresh
export const useDebouncedRefresh = (refreshAuth: () => Promise<boolean>) => {
  const debouncedRefresh = useCallback(
    debounce(refreshAuth, 1000), // 1 second debounce
    [refreshAuth]
  );
  
  return debouncedRefresh;
};

// Optimized fetch interceptor
export const createOptimizedInterceptor = () => {
  const requestQueue = new Map();
  
  return async (input: RequestInfo | URL, init?: RequestInit) => {
    const requestKey = `${input.toString()}-${JSON.stringify(init)}`;
    
    // Deduplicate identical requests
    if (requestQueue.has(requestKey)) {
      return requestQueue.get(requestKey);
    }
    
    const requestPromise = fetch(input, init);
    requestQueue.set(requestKey, requestPromise);
    
    try {
      const response = await requestPromise;
      return response;
    } finally {
      // Clean up after request completes
      setTimeout(() => requestQueue.delete(requestKey), 1000);
    }
  };
};
```

### Backend Optimization

```typescript
// server/middleware/cache.ts
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

// Cache user data
export const cacheUserData = async (userId: number, userData: User) => {
  await redis.setex(`user:${userId}`, 300, JSON.stringify(userData)); // 5 minutes cache
};

export const getCachedUserData = async (userId: number): Promise<User | null> => {
  const cached = await redis.get(`user:${userId}`);
  return cached ? JSON.parse(cached) : null;
};

// Token blacklist
export const blacklistToken = async (token: string, expiresIn: number) => {
  await redis.setex(`blacklist:${token}`, expiresIn, '1');
};

export const isTokenBlacklisted = async (token: string): Promise<boolean> => {
  const result = await redis.get(`blacklist:${token}`);
  return result === '1';
};

// Rate limiting with Redis
export const checkRateLimit = async (key: string, limit: number, window: number): Promise<boolean> => {
  const current = await redis.incr(key);
  if (current === 1) {
    await redis.expire(key, window);
  }
  return current <= limit;
};
```

### Database Optimization

```sql
-- Add indexes for better performance
CREATE INDEX CONCURRENTLY idx_users_email ON users(email);
CREATE INDEX CONCURRENTLY idx_users_role ON users(role);
CREATE INDEX CONCURRENTLY idx_refresh_tokens_user_id ON refresh_tokens(user_id);
CREATE INDEX CONCURRENTLY idx_refresh_tokens_token ON refresh_tokens(token);
CREATE INDEX CONCURRENTLY idx_refresh_tokens_expires_at ON refresh_tokens(expires_at);

-- Cleanup expired tokens
CREATE OR REPLACE FUNCTION cleanup_expired_tokens()
RETURNS void AS $$
BEGIN
  DELETE FROM refresh_tokens WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- Schedule cleanup (run daily)
SELECT cron.schedule('cleanup-tokens', '0 2 * * *', 'SELECT cleanup_expired_tokens();');
```

---

## 📊 Monitoring & Logging

### Error Tracking

```typescript
// src/utils/errorTracking.ts
import * as Sentry from '@sentry/react';

// Initialize Sentry
Sentry.init({
  dsn: process.env.REACT_APP_SENTRY_DSN,
  environment: process.env.NODE_ENV,
  integrations: [
    new Sentry.BrowserTracing(),
  ],
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
  beforeSend(event) {
    // Filter out sensitive data
    if (event.request?.headers?.Authorization) {
      delete event.request.headers.Authorization;
    }
    return event;
  }
});

// Auth error tracking
export const trackAuthError = (error: Error, context: Record<string, any> = {}) => {
  Sentry.withScope((scope) => {
    scope.setTag('component', 'auth');
    scope.setContext('auth_context', context);
    Sentry.captureException(error);
  });
};

// Performance tracking
export const trackAuthPerformance = (operation: string, duration: number) => {
  Sentry.addBreadcrumb({
    category: 'auth.performance',
    message: `${operation} completed in ${duration}ms`,
    level: 'info',
    data: { operation, duration }
  });
};
```

### Backend Logging

```typescript
// server/utils/logger.ts
import winston from 'winston';
import { Request, Response } from 'express';

// Configure logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'auth-service' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    ...(process.env.NODE_ENV !== 'production' ? [
      new winston.transports.Console({
        format: winston.format.simple()
      })
    ] : [])
  ]
});

// Auth event logging
export const logAuthEvent = (event: string, userId?: number, metadata: Record<string, any> = {}) => {
  logger.info('Auth event', {
    event,
    userId,
    timestamp: new Date().toISOString(),
    ...metadata
  });
};

// Security event logging
export const logSecurityEvent = (event: string, req: Request, metadata: Record<string, any> = {}) => {
  logger.warn('Security event', {
    event,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    timestamp: new Date().toISOString(),
    ...metadata
  });
};

// Request logging middleware
export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info('HTTP Request', {
      method: req.method,
      url: req.url,
      status: res.statusCode,
      duration,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });
  });
  
  next();
};
```

### Health Checks

```typescript
// server/routes/health.ts
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import Redis from 'ioredis';

const router = Router();
const prisma = new PrismaClient();
const redis = new Redis(process.env.REDIS_URL);

// Basic health check
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});

// Detailed health check
router.get('/health/detailed', async (req, res) => {
  const checks = {
    database: false,
    redis: false,
    auth: false
  };
  
  try {
    // Database check
    await prisma.$queryRaw`SELECT 1`;
    checks.database = true;
  } catch (error) {
    logger.error('Database health check failed', error);
  }
  
  try {
    // Redis check
    await redis.ping();
    checks.redis = true;
  } catch (error) {
    logger.error('Redis health check failed', error);
  }
  
  try {
    // Auth service check
    const testToken = jwt.sign({ test: true }, process.env.JWT_SECRET!, { expiresIn: '1s' });
    jwt.verify(testToken, process.env.JWT_SECRET!);
    checks.auth = true;
  } catch (error) {
    logger.error('Auth health check failed', error);
  }
  
  const allHealthy = Object.values(checks).every(Boolean);
  
  res.status(allHealthy ? 200 : 503).json({
    status: allHealthy ? 'ok' : 'error',
    checks,
    timestamp: new Date().toISOString()
  });
});

export default router;
```

---

## 🚀 Deployment Strategies

### Docker Configuration

```dockerfile
# Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY pnpm-lock.yaml ./

# Install dependencies
RUN npm install -g pnpm
RUN pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Build application
RUN pnpm run build

# Production stage
FROM node:18-alpine AS production

WORKDIR /app

# Install production dependencies
COPY package*.json ./
COPY pnpm-lock.yaml ./
RUN npm install -g pnpm
RUN pnpm install --frozen-lockfile --prod

# Copy built application
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server ./server

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001
USER nextjs

# Expose port
EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3001/health || exit 1

# Start application
CMD ["node", "server/index.js"]
```

### Docker Compose

```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
      - JWT_SECRET=${JWT_SECRET}
      - REDIS_URL=redis://redis:6379
    depends_on:
      - postgres
      - redis
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3001/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=${DB_NAME}
      - POSTGRES_USER=${DB_USER}
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./backups:/backups
    restart: unless-stopped
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${DB_USER}"]
      interval: 30s
      timeout: 10s
      retries: 3

  redis:
    image: redis:7-alpine
    command: redis-server --appendonly yes
    volumes:
      - redis_data:/data
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 30s
      timeout: 10s
      retries: 3

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
```

### Kubernetes Deployment

```yaml
# k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: auth-app
  labels:
    app: auth-app
spec:
  replicas: 3
  selector:
    matchLabels:
      app: auth-app
  template:
    metadata:
      labels:
        app: auth-app
    spec:
      containers:
      - name: auth-app
        image: your-registry/auth-app:latest
        ports:
        - containerPort: 3001
        env:
        - name: NODE_ENV
          value: "production"
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: auth-secrets
              key: database-url
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: auth-secrets
              key: jwt-secret
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 3001
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health/detailed
            port: 3001
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: auth-service
spec:
  selector:
    app: auth-app
  ports:
  - protocol: TCP
    port: 80
    targetPort: 3001
  type: LoadBalancer
```

---

## 🔧 Troubleshooting

### Common Issues

#### 1. Token Refresh Loops

**Symptoms**: Infinite refresh requests, high CPU usage

**Diagnosis**:
```bash
# Check logs for refresh patterns
grep "refresh" /var/log/app.log | tail -100

# Monitor API calls
curl -H "Authorization: Bearer $TOKEN" http://localhost:3001/api/auth/me
```

**Solutions**:
- Check `useCallback` dependencies
- Verify refresh token expiration
- Implement request deduplication

#### 2. Memory Leaks

**Symptoms**: Increasing memory usage, slow performance

**Diagnosis**:
```bash
# Monitor memory usage
docker stats auth-app

# Check for event listener leaks
node --inspect server/index.js
```

**Solutions**:
- Ensure proper cleanup in `useEffect`
- Clear intervals on unmount
- Remove event listeners

#### 3. Database Connection Issues

**Symptoms**: Connection timeouts, auth failures

**Diagnosis**:
```sql
-- Check active connections
SELECT count(*) FROM pg_stat_activity;

-- Check slow queries
SELECT query, mean_time, calls 
FROM pg_stat_statements 
ORDER BY mean_time DESC 
LIMIT 10;
```

**Solutions**:
- Increase connection pool size
- Optimize database queries
- Implement connection retry logic

### Debug Commands

```bash
# Check application logs
docker logs auth-app --tail=100 -f

# Monitor system resources
top -p $(pgrep -f "node server")

# Test API endpoints
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Check database connectivity
psql $DATABASE_URL -c "SELECT version();"

# Test Redis connectivity
redis-cli -u $REDIS_URL ping

# Verify SSL certificates
openssl s_client -connect yourdomain.com:443 -servername yourdomain.com
```

---

## 🔄 Maintenance

### Regular Tasks

#### Daily
- [ ] Check application logs for errors
- [ ] Monitor system resources
- [ ] Verify backup completion
- [ ] Review security alerts

#### Weekly
- [ ] Update dependencies (security patches)
- [ ] Review performance metrics
- [ ] Clean up expired tokens
- [ ] Analyze user activity patterns

#### Monthly
- [ ] Security audit
- [ ] Performance optimization review
- [ ] Database maintenance
- [ ] Disaster recovery testing

### Backup Strategy

```bash
#!/bin/bash
# backup.sh

# Database backup
pg_dump $DATABASE_URL > "backups/db_$(date +%Y%m%d_%H%M%S).sql"

# Redis backup
redis-cli -u $REDIS_URL --rdb "backups/redis_$(date +%Y%m%d_%H%M%S).rdb"

# Application logs backup
tar -czf "backups/logs_$(date +%Y%m%d_%H%M%S).tar.gz" logs/

# Clean old backups (keep 30 days)
find backups/ -name "*.sql" -mtime +30 -delete
find backups/ -name "*.rdb" -mtime +30 -delete
find backups/ -name "*.tar.gz" -mtime +30 -delete

echo "Backup completed: $(date)"
```

### Update Procedure

```bash
#!/bin/bash
# update.sh

set -e

echo "Starting deployment..."

# 1. Backup current version
./backup.sh

# 2. Pull latest code
git pull origin main

# 3. Install dependencies
pnpm install --frozen-lockfile

# 4. Run tests
pnpm test

# 5. Build application
pnpm run build

# 6. Run database migrations
pnpm run db:migrate

# 7. Restart services
docker-compose down
docker-compose up -d

# 8. Health check
sleep 30
curl -f http://localhost:3001/health || exit 1

echo "Deployment completed successfully!"
```

---

**Last Updated**: December 2024  
**Version**: 2.0.0  
**Environment**: Production Ready