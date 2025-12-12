/**
 * Customer routes - menggunakan modul yang sudah dipisahkan sesuai SRP
 */
import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import customerRoutes from './customers/routes';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticateToken);

// Use customer routes
router.use('/', customerRoutes);

export default router;
