import { User } from '../../types';
import { RefreshTokenResponse } from './types';

/**
 * Service untuk mengelola API calls terkait autentikasi
 */
export class AuthService {
  private static readonly BASE_URL = 'http://localhost:3001/api/auth';

  /**
   * Memverifikasi token dengan server
   */
  static async verifyToken(token: string): Promise<User | null> {
    console.log('verifyToken');
    
    try {
      const response = await fetch(`${this.BASE_URL}/me`, {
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
  }

  /**
   * Refresh token dengan server
   */
  static async refreshToken(currentToken: string): Promise<RefreshTokenResponse | null> {
    console.log('refreshToken');
    
    try {
      const response = await fetch(`${this.BASE_URL}/refresh`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${currentToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        return null;
      }

      const data = await response.json();
      return {
        token: data.token,
        user: data.user
      };
    } catch (error) {
      console.error('Error refreshing token:', error);
      return null;
    }
  }

  /**
   * Membuat headers dengan authorization
   */
  static createAuthHeaders(token: string): Headers {
    const headers = new Headers();
    headers.set('Authorization', `Bearer ${token}`);
    headers.set('Content-Type', 'application/json');
    return headers;
  }

  /**
   * Mengecek apakah URL adalah API endpoint
   */
  static isApiEndpoint(url: string): boolean {
    return url.includes('localhost:3001/api') || url.includes('/api');
  }
}