import React from 'react';
import { Icon } from '../../layout/Icon';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Komponen search input yang dapat digunakan kembali
 * Mengikuti prinsip DRY dan SRP
 */
const SearchInput: React.FC<SearchInputProps> = ({ 
  value, 
  onChange, 
  placeholder = 'Cari customer berdasarkan nama, nomor, telepon, atau alamat...',
  className = '',
  size = 'md'
}) => {
  const sizeClasses = {
    sm: {
      container: 'pl-8 pr-3 py-2',
      icon: 'left-2 w-4 h-4',
      text: 'text-sm'
    },
    md: {
      container: 'pl-10 pr-4 py-2',
      icon: 'left-3 w-4 h-4',
      text: 'text-sm'
    },
    lg: {
      container: 'pl-12 pr-4 py-3',
      icon: 'left-4 w-5 h-5',
      text: 'text-base'
    }
  };

  const classes = sizeClasses[size];

  return (
    <div className={`relative ${className}`}>
      <Icon 
        name="fas fa-search" 
        className={`absolute ${classes.icon} top-1/2 transform -translate-y-1/2 text-gray-400`} 
      />
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full ${classes.container} ${classes.text} border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white placeholder-gray-500 dark:placeholder-gray-400`}
      />
    </div>
  );
};

export default SearchInput;