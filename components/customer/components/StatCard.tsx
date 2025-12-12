import React from 'react';
import { Icon } from '../../layout/Icon';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: string;
  iconColor?: string;
  className?: string;
}

/**
 * Komponen kartu statistik yang dapat digunakan kembali
 * Mengikuti prinsip DRY dan SRP
 */
const StatCard: React.FC<StatCardProps> = ({ 
  title, 
  value, 
  icon, 
  iconColor = 'text-blue-600',
  className = ''
}) => {
  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 ${className}`}>
      <div className="flex items-center">
        <div className="flex-shrink-0">
          <Icon name={icon} className={`w-8 h-8 ${iconColor}`} />
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
            {title}
          </p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
};

export default StatCard;