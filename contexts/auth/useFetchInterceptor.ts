import { useEffect, useRef } from 'react';
import { AuthState } from './types';
import { AuthService } from './authService';
import { AuthLocalStorage } from './localStorage';

/**
 * Hook untuk mengelola fetch interceptor
 */
export const useFetchInterceptor = (
  authState: AuthState,
  refreshAuth: () => Promise<boolean>
) => {
  const authStateRef = useRef(authState);
  const refreshAuthRef = useRef(refreshAuth);
  
  // Update refs dengan nilai terbaru
  authStateRef.current = authState;
  refreshAuthRef.current = refreshAuth;
  
  useEffect(() => {
    const originalFetch = window.fetch;
    console.log('originalFetch', originalFetch)
    
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const requestInit = init || {};
      const currentAuthState = authStateRef.current;
      const token = currentAuthState.token || AuthLocalStorage.getToken();
      
      // Tambahkan token ke header jika ada dan request ke API
      if (token) {
        const url = typeof input === 'string' ? input : input.toString();
        
        // Hanya tambahkan token untuk request ke API backend
        if (AuthService.isApiEndpoint(url)) {
          const headers = new Headers(requestInit.headers);
          if (!headers.has('Authorization')) {
            headers.set('Authorization', `Bearer ${token}`);
          }
          requestInit.headers = headers;
        }
      }
      console.log('input', input)
      console.log('requestInit', requestInit)

      const response = await originalFetch(input, requestInit);
      
      // Jika response 401, coba refresh auth dulu
      if (response.status === 401 && currentAuthState.isAuthenticated) {
        const refreshed = await refreshAuthRef.current();
        if (!refreshed) {
          return response;
        }
        
        // Jika refresh berhasil, retry request dengan token baru
        const newToken = AuthLocalStorage.getToken();
        if (newToken && requestInit.headers) {
          const headers = new Headers(requestInit.headers);
          headers.set('Authorization', `Bearer ${newToken}`);
          requestInit.headers = headers;
          return originalFetch(input, requestInit);
        }
      }
      
      return response;
    };

    // Cleanup
    return () => {
      window.fetch = originalFetch;
    };
  }, []); // Empty dependency array - setup interceptor hanya sekali
};