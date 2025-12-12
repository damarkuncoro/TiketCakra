import React from 'react';
import { Ticket, TicketStatus, Priority } from '../../types';
import { Icon } from '../layout/Icon';

interface TicketInfoHeaderProps {
  ticket: Ticket | null;
  isCreating: boolean;
}

/**
 * Komponen untuk menampilkan informasi lengkap tiket di bagian atas
 * Menampilkan ID tiket, status, prioritas, tanggal, dan informasi pelanggan
 */
const TicketInfoHeader: React.FC<TicketInfoHeaderProps> = ({ ticket, isCreating }) => {
  if (isCreating || !ticket) {
    return null;
  }

  /**
   * Fungsi untuk mendapatkan warna status
   */
  const getStatusColor = (status: TicketStatus) => {
    switch (status) {
      case TicketStatus.OPEN:
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case TicketStatus.IN_PROGRESS:
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case TicketStatus.CLOSED:
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  /**
   * Fungsi untuk mendapatkan warna prioritas
   */
  const getPriorityColor = (priority: Priority) => {
    switch (priority) {
      case Priority.HIGH:
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case Priority.MEDIUM:
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case Priority.LOW:
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  /**
   * Fungsi untuk mendapatkan ikon prioritas
   */
  const getPriorityIcon = (priority: Priority) => {
    switch (priority) {
      case Priority.HIGH:
        return 'fas fa-exclamation-triangle';
      case Priority.MEDIUM:
        return 'fas fa-exclamation-circle';
      case Priority.LOW:
        return 'fas fa-info-circle';
      default:
        return 'fas fa-info-circle';
    }
  };

  return (
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700 border-b border-gray-200 dark:border-gray-600 p-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        {/* Informasi Utama Tiket */}
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex items-center gap-2">
              <Icon name="fas fa-ticket-alt" className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Tiket #{ticket.id}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(ticket.status)}`}>
                {ticket.status}
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getPriorityColor(ticket.priority)}`}>
                <Icon name={getPriorityIcon(ticket.priority)} className="w-3 h-3" />
                {ticket.priority}
              </span>
            </div>
          </div>
          
          <div className="text-sm text-gray-600 dark:text-gray-300">
            <span className="font-medium">Kategori:</span> {ticket.category || 'Keluhan Umum'}
          </div>
        </div>

        {/* Informasi Pelanggan */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-200 dark:border-gray-600">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
              {ticket.customerName?.charAt(0)?.toUpperCase()}
            </div>
            <div>
              <div className="font-medium text-gray-900 dark:text-white">
                {ticket.customerName}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                ID: {ticket.customerNumber}
              </div>
            </div>
          </div>
        </div>

        {/* Informasi Waktu */}
        <div className="text-right">
          <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">
            Dibuat pada
          </div>
          <div className="text-sm font-medium text-gray-900 dark:text-white">
            {new Date(ticket.createdAt).toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </div>
          {ticket.updatedAt && ticket.updatedAt !== ticket.createdAt && (
            <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              Diperbarui: {new Date(ticket.updatedAt).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TicketInfoHeader;