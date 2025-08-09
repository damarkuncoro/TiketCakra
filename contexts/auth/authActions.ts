import { User } from '../../types';
import { AuthState } from './types';
import { AuthService } from './authService';
import { AuthLocalStorage } from './localStorage';

/**
 * Actions untuk mengelola operasi autentikasi
 */
export class AuthActions {
  /**
   * Melakukan login user
   */
  static login(
    token: string,
    user: User,
    setAuthState: (state: AuthState) => void,
    setIsLoading: (loading: boolean) => void
  ): void {
    console.log('login');
    
    AuthLocalStorage.setAuthData(token, user);
    setAuthState({
      isAuthenticated: true,
      user,
      token
    });
    setIsLoading(false);
  }

  /**
   * Melakukan logout user
   */
  static logout(setAuthState: (state: AuthState) => void): void {
    console.log('logout');
    
    AuthLocalStorage.clearAll();
    setAuthState({
      isAuthenticated: false,
      user: null,
      token: null
    });
  }

  /**
   * Mengecek autentikasi dari localStorage
   */
  static async checkAuth(
    setAuthState: (state: AuthState) => void,
    setIsLoading: (loading: boolean) => void
  ): Promise<boolean> {
    console.log('checkAuth');
    setIsLoading(true);
    
    try {
      const { token, user } = AuthLocalStorage.getAuthData();

      if (!token || !user) {
        setIsLoading(false);
        return false;
      }

      // Verifikasi token dengan server
      const verifiedUser = await AuthService.verifyToken(token);
      
      if (!verifiedUser) {
        // Token tidak valid, hapus dari localStorage
        this.logout(setAuthState);
        setIsLoading(false);
        return false;
      }

      // Token valid, set state
      setAuthState({
        isAuthenticated: true,
        user: verifiedUser,
        token
      });
      
      setIsLoading(false);
      return true;
    } catch (error) {
      console.error('Error checking auth:', error);
      this.logout(setAuthState);
      setIsLoading(false);
      return false;
    }
  }

  /**
   * Refresh autentikasi
   */
  static async refreshAuth(
    setAuthState: (state: AuthState) => void
  ): Promise<boolean> {
    console.log('refreshAuth');
    
    const token = AuthLocalStorage.getToken();
    if (!token) {
      this.logout(setAuthState);
      return false;
    }

    // Coba refresh token dulu
    const refreshResult = await AuthService.refreshToken(token);
    if (refreshResult) {
      // Update token dan user data
      AuthLocalStorage.setAuthData(refreshResult.token, refreshResult.user);
      
      setAuthState({
        isAuthenticated: true,
        user: refreshResult.user,
        token: refreshResult.token
      });
      
      return true;
    }

    // Jika refresh gagal, coba verifikasi token lama
    const user = await AuthService.verifyToken(token);
    if (!user) {
      this.logout(setAuthState);
      // Tampilkan notifikasi bahwa sesi telah berakhir
      this.handleSessionExpired();
      return false;
    }

    setAuthState({
      isAuthenticated: true,
      user,
      token
    });
    return true;
  }

  /**
   * Menangani sesi yang berakhir
   */
  private static handleSessionExpired(): void {
    if (window.location.pathname !== '/login') {
      alert('Sesi Anda telah berakhir. Silakan login kembali.');
      window.location.href = '/login';
    }
  }
}