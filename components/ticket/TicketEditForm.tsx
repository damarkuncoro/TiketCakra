import React from 'react';
import { TicketStatus, Priority } from '../../types';
import { Icon } from '../layout/Icon';

interface TicketFormData {
  customerName: string;
  customerNumber: string;
  category: string;
  issueDescription: string;
  status: TicketStatus;
  priority: Priority;
}

interface TicketEditFormProps {
  formData: TicketFormData;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  isTicketClosed: boolean;
}

/**
 * Komponen form untuk mengedit tiket yang sudah ada
 * Menampilkan detail keluhan dan informasi tiket
 */
const TicketEditForm: React.FC<TicketEditFormProps> = ({ formData, onChange, isTicketClosed }) => {
  return (
    <div className="space-y-6">
      {/* Issue Description Section */}
      <div className="bg-white dark:bg-gray-800 p-5 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
          <Icon name="fas fa-exclamation-triangle" className="w-5 h-5 mr-2 text-orange-600" />
          Detail Keluhan
        </h3>
        <div>
          <label htmlFor="issueDescription" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Deskripsi Keluhan</label>
          <textarea 
            name="issueDescription" 
            id="issueDescription" 
            value={formData.issueDescription} 
            onChange={onChange} 
            disabled={isTicketClosed} 
            rows={4} 
            className="w-full bg-white dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 dark:disabled:bg-gray-700/50 disabled:cursor-not-allowed transition-all duration-200" 
            placeholder="Jelaskan keluhan pelanggan secara detail..."
            required 
          />
        </div>
      </div>
      
      {/* Ticket Information Section */}
      <div className="bg-white dark:bg-gray-800 p-5 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
          <Icon name="fas fa-cog" className="w-5 h-5 mr-2 text-green-600" />
          Informasi Tiket
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="priority" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Prioritas</label>
            <select 
              name="priority" 
              id="priority" 
              value={formData.priority} 
              onChange={onChange} 
              disabled={isTicketClosed} 
              className="w-full bg-white dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 dark:disabled:bg-gray-700/50 disabled:cursor-not-allowed transition-all duration-200"
            >
              {Object.values(Priority).map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="status" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Status</label>
            <select 
              name="status" 
              id="status" 
              value={formData.status} 
              onChange={onChange} 
              disabled={isTicketClosed} 
              className="w-full bg-white dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 dark:disabled:bg-gray-700/50 disabled:cursor-not-allowed transition-all duration-200"
            >
              {Object.values(TicketStatus).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="category" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Kategori</label>
            <input 
              type="text" 
              name="category" 
              id="category" 
              value={formData.category} 
              onChange={onChange} 
              disabled={isTicketClosed} 
              placeholder="cth: Koneksi Lambat" 
              className="w-full bg-white dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 dark:disabled:bg-gray-700/50 disabled:cursor-not-allowed transition-all duration-200"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketEditForm;