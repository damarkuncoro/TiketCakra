import React from 'react';
import { TicketStatus, Priority } from '../../types';

interface TicketFormData {
  customerName: string;
  customerNumber: string;
  category: string;
  issueDescription: string;
  status: TicketStatus;
  priority: Priority;
}

interface TicketCreateFormProps {
  formData: TicketFormData;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
}

/**
 * Komponen form untuk membuat tiket baru
 * Menampilkan field-field yang diperlukan untuk pembuatan tiket
 */
const TicketCreateForm: React.FC<TicketCreateFormProps> = ({ formData, onChange }) => {
  return (
    <div className="space-y-6">
      {/* Compose Email Form */}
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nama Pelanggan</label>
            <input 
              type="text" 
              name="customerName" 
              value={formData.customerName} 
              onChange={onChange} 
              className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white" 
              required 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nomor Pelanggan</label>
            <input 
              type="text" 
              name="customerNumber" 
              value={formData.customerNumber} 
              onChange={onChange} 
              placeholder="PLG001" 
              className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white" 
              required 
            />
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subjek Keluhan</label>
          <input 
            type="text" 
            name="category" 
            value={formData.category} 
            onChange={onChange} 
            placeholder="Masalah koneksi internet lambat" 
            className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white" 
          />
        </div>
      </div>

      {/* Message Content Area */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Pesan</label>
        <textarea 
          name="issueDescription" 
          value={formData.issueDescription} 
          onChange={onChange} 
          placeholder="Jelaskan keluhan atau masalah yang dialami..." 
          className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white resize-none" 
          rows={8} 
          required 
        />
      </div>
      
      {/* Email Metadata for Creating */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
          <select 
            name="status" 
            value={formData.status} 
            onChange={onChange} 
            className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
          >
            {Object.values(TicketStatus).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Prioritas</label>
          <select 
            name="priority" 
            value={formData.priority} 
            onChange={onChange} 
            className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
          >
            {Object.values(Priority).map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
      </div>
    </div>
  );
};

export default TicketCreateForm;