import React from 'react';
import { Ticket } from '../../types';

interface TicketThreadViewProps {
  ticket: Ticket | null;
}

/**
 * Komponen untuk menampilkan detail tiket dalam format thread email
 * Menampilkan informasi pelanggan dan deskripsi keluhan
 */
const TicketThreadView: React.FC<TicketThreadViewProps> = ({ ticket }) => {
  if (!ticket) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Email Thread View */}
      <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
            {ticket?.customerName?.charAt(0)?.toUpperCase()}
          </div>
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <span className="font-medium text-gray-900 dark:text-white">{ticket?.customerName}</span>
              <span className="text-sm text-gray-500 dark:text-gray-400">#{ticket?.customerNumber}</span>
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              Subjek: <span className="font-medium">{ticket?.category || 'Keluhan Pelanggan'}</span>
            </div>
            <div className="prose prose-sm max-w-none text-gray-800 dark:text-gray-200">
              {ticket?.issueDescription}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketThreadView;