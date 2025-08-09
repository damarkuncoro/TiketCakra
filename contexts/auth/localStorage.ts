import { User } from '../../types';

/**
 * Utility untuk mengelola localStorage auth
 */
export class AuthLocalStorage {
  private static readonly TOKEN_KEY = 'authToken';
  private static readonly USER_KEY = 'currentUser';

  /**
   * Menyimpan token ke localStorage
   */
  static setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  /**
   * Mengambil token dari localStorage
   */
  static getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  /**
   * Menghapus token dari localStorage
   */
  static removeToken(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }

  /**
   * Menyimpan user data ke localStorage
   */
  static setUser(user: User): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  /**
   * Mengambil user data dari localStorage
   */
  static getUser(): User | null {
    const userStr = localStorage.getItem(this.USER_KEY);
    if (!userStr) return null;
    
    try {
      return JSON.parse(userStr);
    } catch (error) {
      console.error('Error parsing user data from localStorage:', error);
      return null;
    }
  }

  /**
   * Menghapus user data dari localStorage
   */
  static removeUser(): void {
    localStorage.removeItem(this.USER_KEY);
  }

  /**
   * Menghapus semua data auth dari localStorage
   */
  static clearAll(): void {
    this.removeToken();
    this.removeUser();
  }

  /**
   * Menyimpan auth data lengkap
   */
  static setAuthData(token: string, user: User): void {
    this.setToken(token);
    this.setUser(user);
  }

  /**
   * Mengambil auth data lengkap
   */
  static getAuthData(): { token: string | null; user: User | null } {
    return {
      token: this.getToken(),
      user: this.getUser()
    };
  }
}