import { User, AuthState } from '../../types';

/**
 * Interface untuk AuthContext
 */
export interface AuthContextType {
  authState: AuthState;
  login: (token: string, user: User) => void;
  logout: () => void;
  isLoading: boolean;
  checkAuth: () => Promise<boolean>;
  refreshAuth: () => Promise<boolean>;
}

/**
 * Re-export AuthState dari types utama untuk konsistensi
 */
export type { AuthState }

/**
 * Interface untuk AuthProvider props
 */
export interface AuthProviderProps {
  children: React.ReactNode;
}

/**
 * Interface untuk refresh token response
 */
export interface RefreshTokenResponse {
  token: string;
  user: User;
}