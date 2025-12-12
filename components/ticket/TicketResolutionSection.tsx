import React from 'react';
import { Ticket, TicketStatus } from '../../types';
import { Icon } from '../layout/Icon';

interface TicketResolutionSectionProps {
  ticket: Ticket | null;
  formData: { status: TicketStatus };
  resolutionText: string;
  onResolutionChange: (value: string) => void;
  isTicketClosed: boolean;
}

/**
 * Komponen untuk bagian resolusi/balasan tiket
 * Menampilkan form untuk menulis solusi atau balasan
 */
const TicketResolutionSection: React.FC<TicketResolutionSectionProps> = ({
  ticket,
  formData,
  resolutionText,
  onResolutionChange,
  isTicketClosed
}) => {
  return (
    <div className="mt-6 border-t border-gray-200 dark:border-gray-700 pt-6">
      <div className="flex items-center space-x-2 mb-4">
        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-semibold text-xs">
          CS
        </div>
        <span className="font-medium text-gray-900 dark:text-white">Customer Service</span>
        <span className="text-sm text-gray-500 dark:text-gray-400">membalas</span>
      </div>
      
      {formData.status === TicketStatus.CLOSED && !isTicketClosed ? (
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Solusi Penanganan (Wajib diisi)</label>
          <textarea 
            name="resolutionText" 
            value={resolutionText} 
            onChange={(e) => onResolutionChange(e.target.value)} 
            rows={6} 
            className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white resize-none" 
            placeholder="Jelaskan solusi yang diberikan untuk menyelesaikan keluhan ini..."
            required 
          />
        </div>
      ) : isTicketClosed && ticket?.resolution ? (
        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-700">
          <p className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap mb-3">{ticket.resolution.solution}</p>
          <div className="flex items-center text-xs text-green-600 dark:text-green-400">
            <Icon name="fas fa-user" className="w-3 h-3 mr-1" />
            Ditutup oleh <strong className="mx-1">{ticket.resolution.closedBy}</strong> pada {new Date(ticket.resolution.closedAt).toLocaleString('id-ID')}
          </div>
        </div>
      ) : (
        <div>
          <textarea 
            name="resolutionText" 
            value={resolutionText} 
            onChange={(e) => onResolutionChange(e.target.value)} 
            rows={6} 
            className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white resize-none" 
            placeholder="Tulis balasan atau solusi untuk pelanggan..."
          />
        </div>
      )}
    </div>
  );
};

export default TicketResolutionSection;