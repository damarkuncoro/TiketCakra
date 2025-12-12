import React from 'react';
import { Icon } from '../../layout/Icon';

interface SuccessMessageProps {
  title?: string;
  message: string;
  variant?: 'success' | 'info';
  className?: string;
  onClose?: () => void;
  autoClose?: boolean;
  duration?: number;
}

/**
 * Komponen success message yang dapat digunakan kembali
 * Mengikuti prinsip DRY dan SRP
 */
const SuccessMessage: React.FC<SuccessMessageProps> = ({ 
  title,
  message, 
  variant = 'success',
  className = '',
  onClose,
  autoClose = false,
  duration = 3000
}) => {
  const variantStyles = {
    success: {
      container: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',
      icon: 'text-green-600 dark:text-green-400',
      title: 'text-green-800 dark:text-green-200',
      message: 'text-green-700 dark:text-green-300',
      iconName: 'fas fa-check-circle'
    },
    info: {
      container: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
      icon: 'text-blue-600 dark:text-blue-400',
      title: 'text-blue-800 dark:text-blue-200',
      message: 'text-blue-700 dark:text-blue-300',
      iconName: 'fas fa-info-circle'
    }
  };

  const styles = variantStyles[variant];

  // Auto close functionality
  React.useEffect(() => {
    if (autoClose && onClose) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [autoClose, onClose, duration]);

  return (
    <div className={`border rounded-xl p-6 ${styles.container} ${className} relative`}>
      <div className="flex items-center gap-3">
        <Icon name={styles.iconName} className={`w-6 h-6 ${styles.icon}`} />
        <div className="flex-1">
          {title && (
            <h3 className={`text-lg font-semibold ${styles.title}`}>
              {title}
            </h3>
          )}
          <p className={`${styles.message} ${title ? 'mt-1' : ''}`}>
            {message}
          </p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className={`ml-auto p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors ${styles.icon}`}
          >
            <Icon name="fas fa-times" className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default SuccessMessage;