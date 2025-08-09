import { useEffect, useRef } from 'react';

/**
 * Hook untuk mengelola initial authentication check
 */
export const useInitialAuth = (checkAuth: () => Promise<boolean>) => {
  const hasInitialized = useRef(false);
  
  useEffect(() => {
    if (!hasInitialized.current) {
      hasInitialized.current = true;
      checkAuth();
    }
  }, []); // Empty dependency array untuk hanya run sekali
};