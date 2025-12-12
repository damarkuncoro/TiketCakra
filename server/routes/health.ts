/**
 * Health check endpoint untuk monitoring aplikasi
 * Menyediakan informasi status aplikasi, database, dan dependencies
 */

import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

/**
 * Interface untuk response health check
 */
interface HealthCheckResponse {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  uptime: number;
  version: string;
  environment: string;
  services: {
    database: {
      status: 'connected' | 'disconnected';
      responseTime?: number;
    };
    redis?: {
      status: 'connected' | 'disconnected';
      responseTime?: number;
    };
  };
  memory: {
    used: number;
    total: number;
    percentage: number;
  };
  system: {
    platform: string;
    nodeVersion: string;
    pid: number;
  };
}

/**
 * Fungsi untuk mengecek koneksi database
 */
const checkDatabaseConnection = async (): Promise<{ status: 'connected' | 'disconnected'; responseTime?: number }> => {
  try {
    const startTime = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    const responseTime = Date.now() - startTime;
    
    return {
      status: 'connected',
      responseTime
    };
  } catch (error) {
    console.error('Database health check failed:', error);
    return {
      status: 'disconnected'
    };
  }
};

/**
 * Fungsi untuk mengecek koneksi Redis (jika ada)
 */
const checkRedisConnection = async (): Promise<{ status: 'connected' | 'disconnected'; responseTime?: number }> => {
  try {
    // TODO: Implement Redis health check jika Redis digunakan
    // const startTime = Date.now();
    // await redisClient.ping();
    // const responseTime = Date.now() - startTime;
    
    return {
      status: 'connected',
      responseTime: 0
    };
  } catch (error) {
    console.error('Redis health check failed:', error);
    return {
      status: 'disconnected'
    };
  }
};

/**
 * Fungsi untuk mendapatkan informasi memory usage
 */
const getMemoryUsage = () => {
  const memUsage = process.memoryUsage();
  const totalMemory = memUsage.heapTotal;
  const usedMemory = memUsage.heapUsed;
  const percentage = Math.round((usedMemory / totalMemory) * 100);
  
  return {
    used: Math.round(usedMemory / 1024 / 1024), // MB
    total: Math.round(totalMemory / 1024 / 1024), // MB
    percentage
  };
};

/**
 * GET /health
 * Endpoint untuk health check aplikasi
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const startTime = Date.now();
    
    // Check database connection
    const databaseHealth = await checkDatabaseConnection();
    
    // Check Redis connection (optional)
    // const redisHealth = await checkRedisConnection();
    
    // Get system information
    const memoryUsage = getMemoryUsage();
    const uptime = Math.floor(process.uptime());
    
    // Determine overall status
    const isHealthy = databaseHealth.status === 'connected';
    
    const healthResponse: HealthCheckResponse = {
      status: isHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      uptime,
      version: process.env.npm_package_version || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      services: {
        database: databaseHealth,
        // redis: redisHealth
      },
      memory: memoryUsage,
      system: {
        platform: process.platform,
        nodeVersion: process.version,
        pid: process.pid
      }
    };
    
    const responseTime = Date.now() - startTime;
    
    // Set appropriate HTTP status code
    const statusCode = isHealthy ? 200 : 503;
    
    res.status(statusCode).json({
      ...healthResponse,
      responseTime: `${responseTime}ms`
    });
    
  } catch (error) {
    console.error('Health check error:', error);
    
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: 'Internal server error during health check',
      uptime: Math.floor(process.uptime()),
      environment: process.env.NODE_ENV || 'development'
    });
  }
});

/**
 * GET /health/ready
 * Readiness probe untuk Kubernetes/Docker
 */
router.get('/ready', async (req: Request, res: Response) => {
  try {
    // Check if application is ready to serve requests
    const databaseHealth = await checkDatabaseConnection();
    
    if (databaseHealth.status === 'connected') {
      res.status(200).json({
        status: 'ready',
        timestamp: new Date().toISOString()
      });
    } else {
      res.status(503).json({
        status: 'not ready',
        timestamp: new Date().toISOString(),
        reason: 'Database not connected'
      });
    }
  } catch (error) {
    res.status(503).json({
      status: 'not ready',
      timestamp: new Date().toISOString(),
      error: 'Health check failed'
    });
  }
});

/**
 * GET /health/live
 * Liveness probe untuk Kubernetes/Docker
 */
router.get('/live', (req: Request, res: Response) => {
  // Simple liveness check - if this endpoint responds, the app is alive
  res.status(200).json({
    status: 'alive',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime())
  });
});

export default router;