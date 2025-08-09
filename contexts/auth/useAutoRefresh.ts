import { useEffect, useRef } from 'react';
import { AuthState } from './types';
import { AuthService } from './authService';
import { AuthLocalStorage } from './localStorage';

/**
 * Hook untuk mengelola auto-refresh token
 */
export const useAutoRefresh = (
  authState: AuthState,
  setAuthState: (state: AuthState) => void
) => {
  const setAuthStateRef = useRef(setAuthState);
  setAuthStateRef.current = setAuthState;
  
  useEffect(() => {
    if (!authState.isAuthenticated) {
      return;
    }

    // Refresh token setiap 20 menit (token berlaku 24 jam)
    const refreshInterval = setInterval(async () => {
      await handleAutoRefresh(setAuthStateRef.current);
    }, 20 * 60 * 1000); // 20 menit

    return () => {
      clearInterval(refreshInterval);
    };
  }, [authState.isAuthenticated]); // Hapus setAuthState dari dependency
};

/**
 * Menangani auto-refresh token
 */
const handleAutoRefresh = async (
  setAuthState: (state: AuthState) => void
): Promise<void> => {
  const currentToken = AuthLocalStorage.getToken();
  
  if (!currentToken) {
    return;
  }

  const refreshResult = await AuthService.refreshToken(currentToken);
  
  if (refreshResult) {
    AuthLocalStorage.setAuthData(refreshResult.token, refreshResult.user);
    
    setAuthState({
      isAuthenticated: true,
      user: refreshResult.user,
      token: refreshResult.token
    });
    
    console.log('Token berhasil diperbarui secara otomatis');
  } else {
    console.log('Auto-refresh token gagal, user mungkin perlu login ulang');
  }
};