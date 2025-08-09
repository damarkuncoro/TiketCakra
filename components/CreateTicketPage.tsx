import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTickets, useCustomers } from '../lib/hooks';
import { Priority, TicketStatus } from '../types';
import Sidebar from './Sidebar';
import Header from './Header';

interface CreateTicketPageProps {
  onToggleSidebar: () => void;
  isSidebarOpen: boolean;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

/**
 * Halaman untuk membuat tiket baru
 */
export function CreateTicketPage({ 
  onToggleSidebar, 
  isSidebarOpen, 
  theme, 
  onToggleTheme 
}: CreateTicketPageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { createTicket } = useTickets();
  const { customers } = useCustomers();
  
  // State untuk form data
  const [formData, setFormData] = useState({
    customerNumber: '',
    customerName: '',
    category: '',
    issueDescription: '',
    priority: Priority.MEDIUM,
    status: TicketStatus.OPEN
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Mendapatkan prefill data dari state navigasi
  const prefillData = location.state?.prefillData;
  
  // Prefill data jika ada dari state navigasi
  useEffect(() => {
    if (prefillData) {
      setFormData(prev => ({
        ...prev,
        ...prefillData
      }));
    }
  }, [prefillData]);
  
  /**
   * Handle perubahan input form
   */
  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Auto-fill customer name jika customer number berubah
    if (field === 'customerNumber') {
      const customer = customers.find(c => c.customerNumber === value);
      setFormData(prev => ({
        ...prev,
        customerName: customer?.name || ''
      }));
    }
  };
  
  /**
   * Handle submit form
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.customerNumber || !formData.issueDescription) {
      setError('Nomor pelanggan dan deskripsi masalah wajib diisi');
      return;
    }
    
    setIsSubmitting(true);
    setError(null);
    
    try {
      // Generate ticket number
      const ticketNumber = `TKT-${String(Date.now()).slice(-6)}`;
      
      await createTicket({
        ticketNumber,
        customerNumber: formData.customerNumber,
        issueDescription: formData.issueDescription,
        priority: formData.priority,
        status: formData.status,
        category: formData.category
      });
      
      // Redirect ke halaman tiket setelah berhasil
      navigate('/tickets', { 
        state: { 
          message: 'Tiket berhasil dibuat',
          type: 'success'
        }
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat tiket');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  /**
   * Handle cancel/back
   */
  const handleCancel = () => {
    navigate(-1);
  };
  
  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans">
      <Sidebar 
        isOpen={isSidebarOpen}
        onToggle={onToggleSidebar}
      />
      <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
        <Header 
          title="Buat Tiket Baru" 
          onCreateNewTicket={() => {}} // Disabled karena sudah di halaman create
          theme={theme}
          onToggleTheme={onToggleTheme}
          onToggleSidebar={onToggleSidebar}
          hideCreateButton={true}
        />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900 p-4 lg:p-8">
          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Buat Tiket Baru
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Isi formulir di bawah untuk membuat tiket keluhan baru
              </p>
            </div>
            
            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-red-600 dark:text-red-400">{error}</p>
              </div>
            )}
            
            {/* Form */}
            <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="p-6 space-y-6">
                {/* Customer Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Nomor Pelanggan *
                    </label>
                    <input
                      type="text"
                      value={formData.customerNumber}
                      onChange={(e) => handleInputChange('customerNumber', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder="Masukkan nomor pelanggan"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Nama Pelanggan
                    </label>
                    <input
                      type="text"
                      value={formData.customerName}
                      onChange={(e) => handleInputChange('customerName', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder="Nama akan terisi otomatis"
                      readOnly
                    />
                  </div>
                </div>
                
                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Kategori
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => handleInputChange('category', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  >
                    <option value="">Pilih kategori</option>
                    <option value="Teknis">Teknis</option>
                    <option value="Billing">Billing</option>
                    <option value="Layanan">Layanan</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
                
                {/* Issue Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Deskripsi Masalah *
                  </label>
                  <textarea
                    value={formData.issueDescription}
                    onChange={(e) => handleInputChange('issueDescription', e.target.value)}
                    rows={6}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="Jelaskan masalah yang dialami pelanggan secara detail..."
                    required
                  />
                </div>
                
                {/* Priority and Status */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Prioritas
                    </label>
                    <select
                      value={formData.priority}
                      onChange={(e) => handleInputChange('priority', e.target.value as Priority)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    >
                      <option value={Priority.LOW}>Rendah</option>
                      <option value={Priority.MEDIUM}>Sedang</option>
                      <option value={Priority.HIGH}>Tinggi</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Status
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => handleInputChange('status', e.target.value as TicketStatus)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    >
                      <option value={TicketStatus.OPEN}>Terbuka</option>
                      <option value={TicketStatus.IN_PROGRESS}>Dalam Proses</option>
                    </select>
                  </div>
                </div>
              </div>
              
              {/* Footer */}
              <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700 border-t border-gray-200 dark:border-gray-600 rounded-b-lg flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded-md shadow-sm hover:bg-gray-50 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  disabled={isSubmitting}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Membuat...' : 'Buat Tiket'}
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}