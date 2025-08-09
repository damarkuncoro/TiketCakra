// Re-export dari struktur modular baru
export { AuthProvider, useAuth, useRole } from './auth';
export type { AuthContextType, AuthState } from './auth';

// Backward compatibility - import dari struktur lama jika diperlukan
// File ini akan menjadi bridge untuk migrasi bertahap