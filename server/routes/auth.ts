/**
 * Auth routes - Modular structure
 * 
 * File ini telah direfactor menjadi struktur modular dengan pemisahan:
 * - Types: auth/types/auth.types.ts
 * - Validators: auth/validators/auth.validators.ts
 * - Services: auth/services/auth.service.ts & auth/services/user.service.ts
 * - Controllers: auth/controllers/auth.controller.ts & auth/controllers/user.controller.ts
 * - Routes: auth/auth.routes.ts
 */

export { authRoutes } from './auth/auth.routes';