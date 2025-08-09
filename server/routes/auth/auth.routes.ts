import { Router } from 'express';
import { authenticateToken } from '../../middleware/auth';
import { AuthController, UserController } from './controllers';

// Debug: Verify controller imports
console.log('🔧 AuthController:', typeof AuthController);
console.log('🔧 AuthController.refreshTest:', typeof AuthController.refreshTest);
console.log('🔧 UserController:', typeof UserController);

const router = Router();

// Debug logging untuk memastikan routes ter-load
console.log('🔧 Loading auth routes...');

/**
 * Authentication routes
 */
// POST /api/auth/login - Login user
router.post('/login', AuthController.login);

// POST /api/auth/logout - Logout user
router.post('/logout', authenticateToken, AuthController.logout);

// POST /api/auth/refresh - Refresh token
router.post('/refresh', authenticateToken, AuthController.refreshToken);

// GET /api/auth/me - Get current user info
router.get('/me', authenticateToken, AuthController.getCurrentUser);

// PUT /api/auth/profile - Update profil user
router.put('/profile', authenticateToken, AuthController.updateProfile);

// PUT /api/auth/change-password - Ubah password
router.put('/change-password', authenticateToken, AuthController.changePassword);

/**
 * User management routes (admin only)
 */
// POST /api/auth/register - Register user baru (hanya admin)
router.post('/register', authenticateToken, UserController.createUser);

// GET /api/auth/users - Get all users (admin only)
router.get('/users', authenticateToken, UserController.getAllUsers);

// PUT /api/auth/users/:id - Update user (admin only)
router.put('/users/:id', authenticateToken, UserController.updateUser);

// DELETE /api/auth/users/:id - Delete user (admin only)
router.delete('/users/:id', authenticateToken, UserController.deleteUser);

// PUT /api/auth/users/:id/toggle-status - Toggle user active status (admin only)
router.put('/users/:id/toggle-status', authenticateToken, UserController.toggleUserStatus);

/**
 * Test routes
 */
// POST /api/auth/refresh-test - Test refresh endpoint tanpa middleware
console.log('🔧 Registering route: POST /refresh-test');
router.post('/refresh-test', (req, res, next) => {
  console.log('🎯 refresh-test endpoint hit!');
  return AuthController.refreshTest(req, res);
});

// POST /api/auth/refresh-simple - Simple refresh endpoint untuk testing
console.log('🔧 Registering route: POST /refresh-simple');
router.post('/refresh-simple', AuthController.refreshSimple);

console.log('✅ Auth routes loaded successfully');
console.log('📋 Available routes:', router.stack.map(r => r.route?.path).filter(Boolean));

export { router as authRoutes };