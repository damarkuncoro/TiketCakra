import React, { createContext, useContext, useState, useCallback } from 'react';
import { User } from '../../types';
import { AuthContextType, AuthState, AuthProviderProps } from './types';
import { AuthActions } from './authActions';
import { useAutoRefresh } from './useAutoRefresh';
import { useFetchInterceptor } from './useFetchInterceptor';
import { useInitialAuth } from './useInitialAuth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Provider untuk mengelola state autentikasi
 */
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    token: null
  });
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Fungsi untuk login user
   */
  const login = useCallback((token: string, user: User): void => {
    AuthActions.login(token, user, setAuthState, setIsLoading);
  }, []);

  /**
   * Fungsi untuk logout user
   */
  const logout = useCallback((): void => {
    AuthActions.logout(setAuthState);
  }, []);

  /**
   * Fungsi untuk mengecek autentikasi dari localStorage
   */
  const checkAuth = useCallback(async (): Promise<boolean> => {
    return AuthActions.checkAuth(setAuthState, setIsLoading);
  }, []);

  /**
   * Fungsi untuk refresh autentikasi
   */
  const refreshAuth = useCallback(async (): Promise<boolean> => {
    return AuthActions.refreshAuth(setAuthState);
  }, []);

  // Hooks untuk mengelola side effects
  useInitialAuth(checkAuth);
  useAutoRefresh(authState, setAuthState);
  useFetchInterceptor(authState, refreshAuth);

  const value: AuthContextType = {
    authState,
    login,
    logout,
    isLoading,
    checkAuth,
    refreshAuth
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Hook untuk menggunakan AuthContext
 */
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};