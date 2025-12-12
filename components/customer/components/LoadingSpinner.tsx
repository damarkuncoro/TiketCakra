import React from 'react';
import { Icon } from '../../layout/Icon';

interface LoadingSpinnerProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Komponen loading spinner yang dapat digunakan kembali
 * Mengikuti prinsip DRY dan SRP
 */
const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  message = 'Memuat data...', 
  size = 'md',
  className = ''
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6', 
    lg: 'w-8 h-8'
  };

  const containerClasses = {
    sm: 'h-32',
    md: 'h-64',
    lg: 'h-96'
  };

  return (
    <div className={`flex items-center justify-center ${containerClasses[size]} ${className}`}>
      <div className="flex items-center gap-3">
        <Icon 
          name="fas fa-spinner" 
          className={`${sizeClasses[size]} animate-spin text-blue-600`} 
        />
        <span className="text-gray-600 dark:text-gray-400">{message}</span>
      </div>
    </div>
  );
};

export default LoadingSpinner;