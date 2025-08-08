import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Ticket, TicketStatus, Priority, TicketHistory, HistoryType } from '../types';
import { Icon } from './Icon';
import TicketInfoHeader from './ticket/TicketInfoHeader';
import TicketCreateForm from './ticket/TicketCreateForm';
import TicketThreadView from './ticket/TicketThreadView';
import TicketEditForm from './ticket/TicketEditForm';
import TicketResolutionSection from './ticket/TicketResolutionSection';
import TicketSidebar from './ticket/TicketSidebar';

interface AiSuggestion {
  suggestion: string;
}

/**
 * Halaman detail tiket yang menggantikan modal tiket
 * Menampilkan informasi lengkap tiket dalam layout halaman penuh
 */
const TicketDetailPage: React.FC = () => {
  console.log('TicketDetailPage rendered');
  const navigate = useNavigate();
  const { ticketId } = useParams<{ ticketId: string }>();
  const isCreating = ticketId === 'new';
  
  // State untuk ticket data
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // State untuk form data
  const [formData, setFormData] = useState({
    customerName: '',
    customerNumber: '',
    category: '',
    issueDescription: '',
    status: TicketStatus.OPEN,
    priority: Priority.MEDIUM
  });

  // State untuk resolusi dan pesan
  const [resolutionText, setResolutionText] = useState('');
  const [newMessage, setNewMessage] = useState('');
  
  // State untuk AI suggestion
  const [aiSuggestion, setAiSuggestion] = useState<AiSuggestion | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [errorAi, setErrorAi] = useState<string | null>(null);
  
  // Ref untuk history feed
  const historyFeedRef = useRef<HTMLDivElement>(null);
  
  // Computed values
  const isTicketClosed = ticket?.status === TicketStatus.CLOSED;

  /**
   * Effect untuk memuat data tiket
   */
  useEffect(() => {
    const loadTicket = async () => {
      if (isCreating) {
        console.log('Creating new ticket');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        console.log('Fetching ticket with ID:', ticketId);
        const response = await fetch(`/api/tickets/${ticketId}`);
        console.log('Response:', response);
        console.log('Response Status:', response.status);
        console.log('Response Headers:', response.headers);
        
        if (!response.ok) {
          throw new Error('Tiket tidak ditemukan');
        }
        
        const ticketData = await response.json();
        console.log('Ticket Data:', ticketData);
        setTicket(ticketData);
        
        // Set form data dari ticket yang dimuat
        setFormData({
          customerName: ticketData.customerName,
          customerNumber: ticketData.customerNumber,
          category: ticketData.category || '',
          issueDescription: ticketData.issueDescription,
          status: ticketData.status,
          priority: ticketData.priority
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
      } finally {
        setLoading(false);
      }
    };

    loadTicket();
  }, [ticketId, isCreating]);

  /**
   * Effect untuk scroll ke bawah saat history berubah
   */
  useEffect(() => {
    if (historyFeedRef.current) {
      historyFeedRef.current.scrollTop = historyFeedRef.current.scrollHeight;
    }
  }, [ticket?.history]);

  /**
   * Handler untuk perubahan input form
   */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  /**
   * Handler untuk mendapatkan saran AI
   */
  const handleGetAiSuggestion = async () => {
    if (!formData.issueDescription.trim()) return;
    
    setIsLoadingAi(true);
    setErrorAi(null);
    
    try {
      const response = await fetch('/api/ai/suggestion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ issueDescription: formData.issueDescription })
      });
      
      if (!response.ok) throw new Error('Gagal mendapatkan saran AI');
      
      const data = await response.json();
      setAiSuggestion(data);
    } catch (error) {
      setErrorAi(error instanceof Error ? error.message : 'Terjadi kesalahan');
    } finally {
      setIsLoadingAi(false);
    }
  };

  /**
   * Handler untuk menerapkan saran AI
   */
  const handleApplySuggestion = () => {
    if (aiSuggestion) {
      setResolutionText(aiSuggestion.suggestion);
    }
  };

  /**
   * Handler untuk submit form
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const submitData = {
      ...formData,
      resolution: resolutionText.trim() ? resolutionText : undefined,
      newMessage: newMessage.trim() ? newMessage : undefined
    };
    
    try {
      const url = isCreating ? '/api/tickets' : `/api/tickets/${ticketId}`;
      const method = isCreating ? 'POST' : 'PUT';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submitData)
      });
      
      if (!response.ok) {
        throw new Error('Gagal menyimpan tiket');
      }
      
      // Redirect ke halaman tickets setelah berhasil
      navigate('/tickets');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Terjadi kesalahan');
    }
  };

  /**
   * Handler untuk kembali ke halaman tickets
   */
  const handleBack = () => {
    navigate('/tickets');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Icon name="fas fa-spinner fa-spin" className="w-8 h-8 text-blue-600 mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Memuat tiket...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Icon name="fas fa-exclamation-triangle" className="w-8 h-8 text-red-600 mb-4" />
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={handleBack}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Kembali ke Daftar Tiket
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header Halaman */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={handleBack}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <Icon name="fas fa-arrow-left" className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
              {isCreating ? 'Buat Tiket Baru' : `Detail Tiket #${ticket?.id}`}
            </h1>
          </div>
        </div>
      </div>

      {/* Konten Utama */}
      <div className="max-w-7xl mx-auto p-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
          {/* Informasi Tiket */}
          <TicketInfoHeader ticket={ticket} isCreating={isCreating} />
          
          <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row">
            {/* Konten Utama */}
            <div className="flex-1">
              <div className="p-6">
                {isCreating ? (
                  <TicketCreateForm formData={formData} onChange={handleChange} />
                ) : (
                  <>
                    <TicketThreadView ticket={ticket} />
                    <TicketEditForm 
                      formData={formData} 
                      onChange={handleChange} 
                      isTicketClosed={isTicketClosed} 
                    />
                    <TicketResolutionSection
                      ticket={ticket}
                      formData={formData}
                      resolutionText={resolutionText}
                      onResolutionChange={setResolutionText}
                      isTicketClosed={isTicketClosed}
                    />
                  </>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="lg:w-96 border-l border-gray-200 dark:border-gray-700">
              <TicketSidebar
                ticket={ticket}
                isCreating={isCreating}
                isTicketClosed={isTicketClosed}
                formData={formData}
                isLoadingAi={isLoadingAi}
                errorAi={errorAi}
                aiSuggestion={aiSuggestion}
                newMessage={newMessage}
                onGetAiSuggestion={handleGetAiSuggestion}
                onApplySuggestion={handleApplySuggestion}
                onNewMessageChange={setNewMessage}
                historyFeedRef={historyFeedRef}
              />
            </div>

            {/* Footer dengan Tombol Aksi */}
            <div className="w-full bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-6">
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                  <Icon name="fas fa-shield-alt" className="w-4 h-4 mr-2 text-green-500" />
                  <span>Sistem Penanganan Keluhan Pelanggan</span>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button 
                    type="button" 
                    onClick={handleBack} 
                    className="px-6 py-3 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-medium transition-all duration-200 flex items-center justify-center"
                  >
                    <Icon name="fas fa-times" className="w-4 h-4 mr-2" />
                    Batal
                  </button>
                  <button 
                    type="submit" 
                    disabled={isTicketClosed} 
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-xl font-medium shadow-lg hover:shadow-xl disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center min-w-[200px]"
                  >
                    {isCreating ? (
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
          </form>
        </div>
      </div>
    </div>
  );
};

export default TicketDetailPage;