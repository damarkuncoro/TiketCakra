import React from 'react';
import { Icon } from '../../layout/Icon';

interface ErrorMessageProps {
  title?: string;
  message: string;
  variant?: 'error' | 'warning' | 'info';
  className?: string;
}

/**
 * Komponen error message yang dapat digunakan kembali
 * Mengikuti prinsip DRY dan SRP
 */
const ErrorMessage: React.FC<ErrorMessageProps> = ({ 
  title,
  message, 
  variant = 'error',
  className = ''
}) => {
  const variantStyles = {
    error: {
      container: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',
      icon: 'text-red-600 dark:text-red-400',
      title: 'text-red-800 dark:text-red-200',
      message: 'text-red-700 dark:text-red-300',
      iconName: 'fas fa-exclamation-triangle'
    },
    warning: {
      container: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800',
      icon: 'text-yellow-600 dark:text-yellow-400',
      title: 'text-yellow-800 dark:text-yellow-200',
      message: 'text-yellow-700 dark:text-yellow-300',
      iconName: 'fas fa-exclamation-triangle'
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

  return (
    <div className={`border rounded-xl p-6 ${styles.container} ${className}`}>
      <div className="flex items-center gap-3">
        <Icon name={styles.iconName} className={`w-6 h-6 ${styles.icon}`} />
        <div>
          {title && (
            <h3 className={`text-lg font-semibold ${styles.title}`}>
              {title}
            </h3>
          )}
          <p className={`${styles.message} ${title ? 'mt-1' : ''}`}>
            {message}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ErrorMessage;