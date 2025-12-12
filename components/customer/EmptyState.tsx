import React from 'react';
import { Icon } from '../layout/Icon';

interface EmptyStateProps {
  message?: string;
  description?: string;
  iconName?: string;
}

/**
 * Komponen untuk menampilkan state kosong
 * Bertanggung jawab untuk menampilkan pesan ketika tidak ada data
 */
const EmptyState: React.FC<EmptyStateProps> = ({ 
  message = "Tidak Ada Pelanggan",
  description = "Tidak ditemukan pelanggan yang cocok dengan pencarian Anda.",
  iconName = "fas fa-users-slash"
}) => {
  return (
    <div className="text-center py-16 text-gray-500 dark:text-gray-400">
      <Icon name={iconName} className="text-4xl mb-3 text-gray-400 mx-auto" />
      <h4 className="text-lg font-semibold">{message}</h4>
      <p className="text-sm">{description}</p>
    </div>
  );
};

export default EmptyState;