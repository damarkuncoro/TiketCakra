import { useState, useCallback } from 'react';

interface NotificationState {
  show: boolean;
  message: string;
  title?: string;
  variant: 'success' | 'error' | 'warning' | 'info';
}

interface NotificationOptions {
  title?: string;
  variant?: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
}

/**
 * Hook untuk mengelola notifikasi
 * Mengikuti prinsip SRP dengan fokus pada manajemen state notifikasi
 */
export const useNotification = () => {
  const [notification, setNotification] = useState<NotificationState>({
    show: false,
    message: '',
    variant: 'info'
  });

  /**
   * Menampilkan notifikasi sukses
   */
  const showSuccess = useCallback((message: string, options?: NotificationOptions) => {
    setNotification({
      show: true,
      message,
      title: options?.title,
      variant: 'success'
    });

    // Auto hide setelah duration tertentu
    if (options?.duration !== 0) {
      setTimeout(() => {
        hideNotification();
      }, options?.duration || 3000);
    }
  }, []);

  /**
   * Menampilkan notifikasi error
   */
  const showError = useCallback((message: string, options?: NotificationOptions) => {
    setNotification({
      show: true,
      message,
      title: options?.title,
      variant: 'error'
    });

    // Auto hide setelah duration tertentu
    if (options?.duration !== 0) {
      setTimeout(() => {
        hideNotification();
      }, options?.duration || 5000); // Error lebih lama ditampilkan
    }
  }, []);

  /**
   * Menampilkan notifikasi warning
   */
  const showWarning = useCallback((message: string, options?: NotificationOptions) => {
    setNotification({
      show: true,
      message,
      title: options?.title,
      variant: 'warning'
    });

    // Auto hide setelah duration tertentu
    if (options?.duration !== 0) {
      setTimeout(() => {
        hideNotification();
      }, options?.duration || 4000);
    }
  }, []);

  /**
   * Menampilkan notifikasi info
   */
  const showInfo = useCallback((message: string, options?: NotificationOptions) => {
    setNotification({
      show: true,
      message,
      title: options?.title,
      variant: 'info'
    });

    // Auto hide setelah duration tertentu
    if (options?.duration !== 0) {
      setTimeout(() => {
        hideNotification();
      }, options?.duration || 3000);
    }
  }, []);

  /**
   * Menyembunyikan notifikasi
   */
  const hideNotification = useCallback(() => {
    setNotification(prev => ({ ...prev, show: false }));
  }, []);

  return {
    notification,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    hideNotification
  };
};