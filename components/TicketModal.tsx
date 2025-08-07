import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Ticket, TicketStatus, Priority, AISuggestion, TicketHistory, HistoryType } from '../types';
import { getTicketSuggestions } from '../services/geminiService';
import { Icon } from './Icon';
import { TicketSaveData } from '../App';

interface TicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (ticketData: TicketSaveData) => void;
  ticket: Ticket | null;
  isCreating: boolean;
  prefillData?: Partial<TicketSaveData> | null;
}

const TicketModal: React.FC<TicketModalProps> = ({ isOpen, onClose, onSave, ticket, isCreating, prefillData }) => {
  const initialFormState: Omit<Ticket, 'id' | 'createdAt' | 'history' | 'resolution'> = {
    customerName: '',
    customerNumber: '',
    issueDescription: '',
    priority: Priority.MEDIUM,
    status: TicketStatus.OPEN,
    category: '',
  };

  const [formData, setFormData] = useState(initialFormState);
  const [resolutionText, setResolutionText] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [aiSuggestion, setAiSuggestion] = useState<AISuggestion | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [errorAi, setErrorAi] = useState('');
  const historyFeedRef = useRef<HTMLDivElement>(null);
  
  const isTicketClosed = ticket?.status === TicketStatus.CLOSED;
  const isPrefilled = isCreating && !!prefillData;

  useEffect(() => {
    if (ticket && !isCreating) { // Editing existing ticket
      setFormData({
        customerName: ticket.customerName,
        customerNumber: ticket.customerNumber,
        issueDescription: ticket.issueDescription,
        priority: ticket.priority,
        status: ticket.status,
        category: ticket.category || '',
      });
      setResolutionText(ticket.resolution?.solution || '');
    } else { // Creating a new ticket
      setFormData({ ...initialFormState, ...prefillData });
      setResolutionText('');
    }
    setAiSuggestion(null);
    setErrorAi('');
    setNewMessage('');
  }, [ticket, isCreating, isOpen, prefillData]);
  
  useEffect(() => {
    // Scroll to bottom of history feed
    if (historyFeedRef.current) {
      historyFeedRef.current.scrollTop = historyFeedRef.current.scrollHeight;
    }
  }, [ticket?.history]);


  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleGetAiSuggestion = useCallback(async () => {
    if (!formData.issueDescription) {
      setErrorAi('Deskripsi keluhan tidak boleh kosong.');
      return;
    }
    setIsLoadingAi(true);
    setErrorAi('');
    setAiSuggestion(null);
    try {
      const suggestion = await getTicketSuggestions(formData.issueDescription);
      setAiSuggestion(suggestion);
    } catch (err) {
      setErrorAi('Gagal mendapatkan saran AI. Silakan coba lagi.');
      console.error(err);
    } finally {
      setIsLoadingAi(false);
    }
  }, [formData.issueDescription]);
  
  const handleApplySuggestion = () => {
    if (aiSuggestion) {
      setFormData(prev => ({
        ...prev,
        category: aiSuggestion.category,
        priority: aiSuggestion.priority,
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.status === TicketStatus.CLOSED && !isTicketClosed && !resolutionText.trim()) {
      alert('Solusi penanganan wajib diisi untuk menutup tiket.');
      return;
    }
    onSave({ ...formData, resolutionText, newMessage });
  };
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50">
      <div className="absolute inset-0 md:left-64 bg-white dark:bg-gray-800 flex flex-col">
        <div className="flex justify-between items-center p-3 md:p-5 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg md:text-xl font-bold text-gray-800 dark:text-white">
            {isCreating ? 'Buat Tiket Baru' : `Detail Tiket: ${ticket?.id}`}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
            <Icon name="fas fa-times" className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
          <div className="flex-1 flex flex-col md:grid md:grid-cols-5 min-h-0">
            {/* Left Column: Form Inputs */}
            <div className="md:col-span-3 p-3 md:p-6 space-y-3 md:space-y-5 md:border-r border-gray-200 dark:border-gray-700 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                <div>
                  <label htmlFor="customerName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nama Pelanggan</label>
                  <input type="text" name="customerName" id="customerName" value={formData.customerName} onChange={handleChange} disabled={isTicketClosed || isPrefilled} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-2 md:p-2.5 text-sm focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-200 dark:disabled:bg-gray-700/50 disabled:cursor-not-allowed" required />
                </div>
                <div>
                  <label htmlFor="customerNumber" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nomor Pelanggan</label>
                  <input type="text" name="customerNumber" id="customerNumber" value={formData.customerNumber} onChange={handleChange} disabled={isTicketClosed || isPrefilled} placeholder="cth: PLG001" className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-2 md:p-2.5 text-sm focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-200 dark:disabled:bg-gray-700/50 disabled:cursor-not-allowed" required />
                </div>
              </div>

              <div>
                <label htmlFor="issueDescription" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Deskripsi Keluhan</label>
                <textarea name="issueDescription" id="issueDescription" value={formData.issueDescription} onChange={handleChange} disabled={isTicketClosed} rows={3} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-2 md:p-2.5 text-sm focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-200 dark:disabled:bg-gray-700/50 disabled:cursor-not-allowed" required />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
                <div>
                  <label htmlFor="priority" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Prioritas</label>
                  <select name="priority" id="priority" value={formData.priority} onChange={handleChange} disabled={isTicketClosed} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-2 md:p-2.5 text-sm focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-200 dark:disabled:bg-gray-700/50 disabled:cursor-not-allowed">
                    {Object.values(Priority).map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="status" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                  <select name="status" id="status" value={formData.status} onChange={handleChange} disabled={isTicketClosed} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-2 md:p-2.5 text-sm focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-200 dark:disabled:bg-gray-700/50 disabled:cursor-not-allowed">
                    {Object.values(TicketStatus).map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                 <div className="md:col-span-2 lg:col-span-1">
                    <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Kategori</label>
                    <input type="text" name="category" id="category" value={formData.category} onChange={handleChange} disabled={isTicketClosed} placeholder="cth: Koneksi Lambat" className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-2 md:p-2.5 text-sm focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-200 dark:disabled:bg-gray-700/50 disabled:cursor-not-allowed"/>
                </div>
              </div>

              {formData.status === TicketStatus.CLOSED && !isTicketClosed && (
                <div>
                  <label htmlFor="resolutionText" className="block text-sm font-medium text-yellow-600 dark:text-yellow-400 mb-1">Solusi Penanganan (Wajib diisi)</label>
                  <textarea name="resolutionText" id="resolutionText" value={resolutionText} onChange={(e) => setResolutionText(e.target.value)} rows={3} className="w-full bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-400 dark:border-yellow-600 rounded-lg p-2.5 text-sm focus:ring-yellow-500 focus:border-yellow-500" required />
                </div>
              )}

              {isTicketClosed && ticket.resolution && (
                 <div className="bg-gray-100 dark:bg-gray-900/50 p-4 rounded-lg">
                    <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-2">Solusi Penanganan</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap">{ticket.resolution.solution}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                        Ditutup oleh {ticket.resolution.closedBy} pada {new Date(ticket.resolution.closedAt).toLocaleString('id-ID')}
                    </p>
                </div>
              )}
            </div>

            {/* Right Column: AI Suggestions or History/Chat */}
            <div className="md:col-span-2 bg-gray-50 dark:bg-gray-900/50 flex flex-col max-h-full overflow-hidden border-t md:border-t-0 border-gray-200 dark:border-gray-700">
              {isCreating ? (
                <div className="p-3 md:p-6">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <h3 className="text-base md:text-lg font-semibold text-blue-800 dark:text-blue-300">Asisten AI</h3>
                    <button type="button" onClick={handleGetAiSuggestion} disabled={isLoadingAi} className="flex items-center px-3 py-1.5 bg-blue-600 text-white rounded-lg shadow-sm hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed transition-colors text-sm w-full sm:w-auto justify-center">
                      {isLoadingAi ? <Icon name="fas fa-spinner" className="animate-spin h-4 w-4 mr-2" /> : <Icon name="fas fa-magic" className="h-4 w-4 mr-2" />}
                      {isLoadingAi ? 'Menganalisa...' : 'Dapatkan Saran'}
                    </button>
                  </div>
                  <div className="mt-3 md:mt-4">
                    {errorAi && <p className="text-sm text-red-600 dark:text-red-400">{errorAi}</p>}
                    {aiSuggestion ? (
                      <div className="space-y-3 md:space-y-4 text-sm">
                        {/* AI content here */}
                      </div>
                    ) : !isLoadingAi && !errorAi && (
                      <div className="text-center text-gray-500 dark:text-gray-400 py-6 md:py-10 flex flex-col justify-center items-center">
                        <Icon name="fas fa-lightbulb" className="w-8 md:w-10 h-8 md:h-10 mb-2 text-blue-300" />
                        <p className="text-sm">Klik "Dapatkan Saran" untuk analisa keluhan dari AI.</p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <>
                    <h3 className="text-base md:text-lg font-semibold text-gray-800 dark:text-gray-200 p-3 md:p-5 border-b border-gray-200 dark:border-gray-700">Aktivitas & Catatan</h3>
                    <div ref={historyFeedRef} className="flex-1 overflow-y-auto p-3 md:p-5 space-y-3 md:space-y-5">
                        {ticket?.history?.map((item: TicketHistory, index) => {
                            if (item.type === HistoryType.MESSAGE) {
                                return (
                                    <div key={index} className="flex items-start space-x-2 md:space-x-3">
                                        <img className="h-6 w-6 md:h-8 md:w-8 rounded-full object-cover flex-shrink-0" src="https://picsum.photos/100" alt="User" />
                                        <div className="flex-1 min-w-0">
                                            <div className="bg-blue-100 dark:bg-blue-900/50 p-2 md:p-3 rounded-lg rounded-tl-none">
                                                <p className="text-sm text-gray-800 dark:text-gray-200 break-words">{item.content}</p>
                                            </div>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{item.changedBy} - {new Date(item.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</p>
                                        </div>
                                    </div>
                                )
                            }
                            return (
                                <div key={index} className="flex items-center space-x-2 md:space-x-3 text-xs text-gray-500 dark:text-gray-400">
                                    <div className="flex-grow border-t border-gray-200 dark:border-gray-700"></div>
                                    <Icon name="fas fa-info-circle" className="h-3 w-3 flex-shrink-0" />
                                    <span className="text-center px-2">{item.content} oleh <strong>{item.changedBy}</strong></span>
                                    <div className="flex-grow border-t border-gray-200 dark:border-gray-700"></div>
                                </div>
                            )
                        })}
                    </div>
                    {!isTicketClosed && (
                        <div className="p-3 md:p-4 border-t border-gray-200 dark:border-gray-700">
                            <textarea
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder="Tulis catatan atau pembaruan di sini..."
                                rows={2}
                                className="w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                    )}
                </>
              )}
            </div>
          </div>
          <div className="p-3 md:p-5 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row justify-end gap-3 sm:gap-4">
            <button type="button" onClick={onClose} className="px-4 md:px-6 py-2.5 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500 transition-colors order-2 sm:order-1">Batal</button>
            <button type="submit" disabled={isTicketClosed} className="px-4 md:px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed order-1 sm:order-2">
                {isCreating ? 'Simpan Tiket' : (newMessage.trim() ? 'Simpan & Kirim Catatan' : 'Simpan Perubahan')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TicketModal;