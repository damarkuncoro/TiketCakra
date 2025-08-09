import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { customerRoutes } from './routes/customers';
import { ticketRoutes } from './routes/tickets';
import { authRoutes } from './routes/auth';
import { connectDatabase } from '../lib/database';

// Debug: Verify authRoutes import
console.log('🔧 authRoutes imported:', typeof authRoutes);

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

/**
 * Middleware setup
 */
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`📝 REQUEST: ${req.method} ${req.path} - ${new Date().toISOString()}`);
  console.log(`📝 URL: ${req.url}`);
  console.log(`📝 Headers:`, req.headers);
  next();
});

console.log('🔧 Middleware setup complete');

/**
 * Routes
 */
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/tickets', ticketRoutes);

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

/**
 * Error handling middleware
 */
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

/**
 * Start server
 */
async function startServer() {
  try {
    // Connect to database
    await connectDatabase();
    console.log('✅ Database connected successfully');
    
    // Start server
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📊 API endpoints available at http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();