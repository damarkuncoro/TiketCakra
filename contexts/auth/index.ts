/**
 * 🔐 Modular Authentication System - Main Export File
 * 
 * This file serves as the main entry point for the authentication system,
 * providing a clean and organized way to import all authentication-related
 * modules, hooks, services, and types.
 * 
 * @author Development Team
 * @version 2.0.0
 */

// ============================================================================
// CORE PROVIDERS & CONTEXT
// ============================================================================

export { AuthProvider, useAuth } from './AuthContext';

// ============================================================================
// AUTHENTICATION HOOKS
// ============================================================================
export { useRole } from './useRole';
export { useInitialAuth } from './useInitialAuth';
export { useAutoRefresh } from './useAutoRefresh';
export { useFetchInterceptor } from './useFetchInterceptor';

// ============================================================================
// SERVICES & UTILITIES
// ============================================================================

export { AuthService } from './authService';
export { AuthLocalStorage } from './localStorage';
export { AuthActions } from './authActions';

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export type {
  // Core authentication types
  AuthState,
  AuthContextType,
  AuthProviderProps,
  RefreshTokenResponse
} from './types';

// Re-export User type from main types
export type { User } from '../../types';

// ============================================================================
// CONSTANTS & ENUMS
// ============================================================================

// Note: Constants will be added when implemented

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

// Note: Utility functions will be added when implemented

// ============================================================================
// COMPONENTS (if they exist)
// ============================================================================

// Uncomment these exports when components are created
// export { LoginForm } from './components/LoginForm';
// export { ProtectedRoute } from './components/ProtectedRoute';
// export { RoleGuard } from './components/RoleGuard';
// export { AuthStatus } from './components/AuthStatus';

// ============================================================================
// DEFAULT EXPORT
// ============================================================================

/**
 * Default export providing the most commonly used authentication utilities
 */
import { AuthProvider, useAuth } from './AuthContext';
import { useRole } from './useRole';
import { AuthService } from './authService';
import { AuthLocalStorage } from './localStorage';
import { AuthActions } from './authActions';

const AuthModule = {
  // Core
  AuthProvider,
  useAuth,
  useRole,
  
  // Services
  AuthService,
  AuthLocalStorage,
  
  // Utilities
  AuthActions
};

export default AuthModule;

// ============================================================================
// RE-EXPORTS FOR BACKWARD COMPATIBILITY
// ============================================================================

/**
 * Legacy exports for backward compatibility
 * @deprecated Use named imports instead
 */
export const Auth = AuthModule;

// ============================================================================
// DOCUMENTATION REFERENCES
// ============================================================================

/**
 * 📚 Documentation References:
 * 
 * - 📖 Complete Documentation: ./DOCUMENTATION.md
 * - 🔧 API Reference: ./API_REFERENCE.md
 * - 🧪 Testing Guide: ./TESTING_GUIDE.md
 * - 🚀 Deployment Guide: ./DEPLOYMENT_GUIDE.md
 * - 🔍 Troubleshooting: ./TROUBLESHOOTING.md
 * - 📝 Changelog: ./CHANGELOG.md
 * - 📄 README: ./README.md
 * 
 * 💡 Quick Start:
 * ```typescript
 * import { AuthProvider, useAuth, useRole } from './contexts/auth';
 * 
 * // Wrap your app
 * <AuthProvider>
 *   <App />
 * </AuthProvider>
 * 
 * // Use in components
 * const { authState, login, logout } = useAuth();
 * const { hasRole } = useRole();
 * ```
 * 
 * 🔗 Related Files:
 * - AuthContext.tsx - Main context implementation
 * - AuthProvider.tsx - Provider component
 * - useAuth.ts - Primary authentication hook
 * - useRole.ts - Role-based access control
 * - authService.ts - Core authentication service
 * - localStorage.ts - Storage management
 * - types.ts - TypeScript definitions
 */