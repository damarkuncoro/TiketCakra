import React from 'react';
import { Icon } from '../layout/Icon';

interface TicketModalFooterProps {
  isCreating: boolean;
  isTicketClosed: boolean;
  newMessage: string;
  onClose: () => void;
  onSubmit?: () => void;
  isSaving?: boolean;
}

/**
 * Komponen footer untuk modal tiket
 * Berisi tombol aksi untuk menyimpan atau membatalkan
 */
const TicketModalFooter: React.FC<TicketModalFooterProps> = ({
  isCreating,
  isTicketClosed,
  newMessage,
  onClose,
  onSubmit,
  isSaving = false
}) => {
  return (
    <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-6 flex-shrink-0">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
          <Icon name="fas fa-shield-alt" className="w-4 h-4 mr-2 text-green-500" />
          <span>Sistem Penanganan Keluhan Pelanggan</span>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <button 
            type="button" 
            onClick={onClose} 
            className="px-6 py-3 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-medium transition-all duration-200 flex items-center justify-center"
          >
            <Icon name="fas fa-times" className="w-4 h-4 mr-2" />
            Batal
          </button>
          <button 
            type="submit" 
            disabled={isTicketClosed || isSaving} 
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-xl font-medium shadow-lg hover:shadow-xl disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center min-w-[200px]"
          >
            {isSaving ? (
              <>
                <Icon name="fas fa-spinner" className="w-4 h-4 mr-2 animate-spin" />
                Menyimpan...
              </>
            ) : isCreating ? (
              <>
                <Icon name="fas fa-save" className="w-4 h-4 mr-2" />
                Simpan Tiket Baru
              </>
            ) : newMessage.trim() ? (
              <>
                <Icon name="fas fa-paper-plane" className="w-4 h-4 mr-2" />
                Simpan & Kirim Catatan
              </>
            ) : (
              <>
                <Icon name="fas fa-save" className="w-4 h-4 mr-2" />
                Simpan Perubahan
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TicketModalFooter;