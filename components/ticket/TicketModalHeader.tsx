import React from 'react';
import { Icon } from '../layout/Icon';

interface TicketModalHeaderProps {
  isCreating: boolean;
  onClose: () => void;
}

/**
 * Komponen header untuk modal tiket dengan gaya email
 * Menampilkan tombol navigasi dan judul modal
 */
const TicketModalHeader: React.FC<TicketModalHeaderProps> = ({ isCreating, onClose }) => {
  return (
    <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <Icon name="fas fa-arrow-left" className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Icon name="fas fa-ticket-alt" className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              {isCreating ? 'Buat Tiket Baru' : 'Detail Tiket'}
            </h2>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
            <Icon name="fas fa-star" className="w-5 h-5 text-gray-400" />
          </button>
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
            <Icon name="fas fa-archive" className="w-5 h-5 text-gray-400" />
          </button>
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
            <Icon name="fas fa-trash" className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TicketModalHeader;