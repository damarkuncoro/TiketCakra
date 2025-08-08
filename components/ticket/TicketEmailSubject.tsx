import React from 'react';
import { Ticket } from '@prisma/client';

interface TicketEmailSubjectProps {
  ticket: Ticket | null;
  isCreating: boolean;
}

/**
 * Komponen subjek email untuk modal tiket
 * Menampilkan informasi pengirim, penerima, tanggal, dan prioritas
 */
const TicketEmailSubject: React.FC<TicketEmailSubjectProps> = ({ ticket, isCreating }) => {
  if (isCreating) {
    return null;
  }

  return (
    <div className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700 p-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500 dark:text-gray-400">Dari:</span>
            <span className="text-sm font-medium text-gray-900 dark:text-white">{ticket?.customerName}</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500 dark:text-gray-400">Kepada:</span>
            <span className="text-sm font-medium text-gray-900 dark:text-white">Tim Support</span>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {ticket?.createdAt && new Date(ticket.createdAt).toLocaleDateString('id-ID', { 
              day: 'numeric', 
              month: 'short', 
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </span>
          <div className={`px-2 py-1 rounded-full text-xs font-medium ${
            ticket?.priority === 'HIGH' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' :
            ticket?.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' :
            'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
          }`}>
            {ticket?.priority}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketEmailSubject;