import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthState } from '../types';

interface AuthContextType {
  authState: AuthState;
  login: (token: string, user: User) => void;
  logout: () => void;
  isLoading: boolean;
  checkAuth: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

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
  const login = (token: string, user: User) => {
    localStorage.setItem('authToken', token);
    localStorage.setItem('currentUser', JSON.stringify(user));
    setAuthState({
      isAuthenticated: true,
      user,
      token
    });
    setIsLoading(false);
  };

  /**
   * Fungsi untuk logout user
   */
  const logout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    setAuthState({
      isAuthenticated: false,
      user: null,
      token: null
    });
  };

  /**
   * Fungsi untuk memverifikasi token dengan server
   */
  const verifyToken = async (token: string): Promise<User | null> => {
    try {
      const response = await fetch('http://localhost:3001/api/auth/me', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Token tidak valid');
      }

      const data = await response.json();
      return data.user;
    } catch (error) {
      console.error('Error verifying token:', error);
      return null;
    }
  };

  /**
   * Fungsi untuk mengecek autentikasi dari localStorage
   */
  const checkAuth = async (): Promise<boolean> => {
    setIsLoading(true);
    
    try {
      const token = localStorage.getItem('authToken');
      const userStr = localStorage.getItem('currentUser');

      if (!token || !userStr) {
        setIsLoading(false);
        return false;
      }

      // Verifikasi token dengan server
      const user = await verifyToken(token);
      
      if (!user) {
        // Token tidak valid, hapus dari localStorage
        logout();
        setIsLoading(false);
        return false;
      }

      // Token valid, set state
      setAuthState({
        isAuthenticated: true,
        user,
        token
      });
      
      setIsLoading(false);
      return true;
    } catch (error) {
      console.error('Error checking auth:', error);
      logout();
      setIsLoading(false);
      return false;
    }
  };

  /**
   * Effect untuk mengecek autentikasi saat komponen mount
   */
  useEffect(() => {
    checkAuth();
  }, []);

  /**
   * Effect untuk menambahkan interceptor pada fetch requests
   */
  useEffect(() => {
    const originalFetch = window.fetch;
    
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      // Inisialisasi init jika tidak ada
      const requestInit = init || {};
      
      // Ambil token dari state atau localStorage
      const token = authState.token || localStorage.getItem('authToken');
      
      // Tambahkan token ke header jika ada dan request ke API
      if (token) {
        const url = typeof input === 'string' ? input : input.toString();
        
        // Hanya tambahkan token untuk request ke API backend
        if (url.includes('localhost:3001/api') || url.includes('/api')) {
          const headers = new Headers(requestInit.headers);
          if (!headers.has('Authorization')) {
            headers.set('Authorization', `Bearer ${token}`);
          }
          requestInit.headers = headers;
        }
      }

      const response = await originalFetch(input, requestInit);
      
      // Jika response 401, logout otomatis
      if (response.status === 401 && authState.isAuthenticated) {
        logout();
      }
      
      return response;
    };

    // Cleanup
    return () => {
      window.fetch = originalFetch;
    };
  }, [authState.token, authState.isAuthenticated]);

  const value: AuthContextType = {
    authState,
    login,
    logout,
    isLoading,
    checkAuth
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

/**
 * Hook untuk mengecek apakah user memiliki role tertentu
 */
export const useRole = (requiredRole?: 'ADMIN' | 'OPERATOR') => {
  const { authState } = useAuth();
  
  const hasRole = (role: 'ADMIN' | 'OPERATOR'): boolean => {
    if (!authState.user) return false;
    if (role === 'ADMIN') return authState.user.role === 'ADMIN';
    return authState.user.role === 'ADMIN' || authState.user.role === 'OPERATOR';
  };

  return {
    isAdmin: authState.user?.role === 'ADMIN',
    isOperator: authState.user?.role === 'OPERATOR',
    hasRole,
    canAccess: requiredRole ? hasRole(requiredRole) : true
  };
};