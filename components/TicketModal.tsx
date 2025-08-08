import React, { useState, useEffect, useRef } from 'react';
import { Ticket, TicketStatus, Priority, TicketHistory, HistoryType } from '../types';
import TicketModalHeader from './ticket/TicketModalHeader';
import TicketEmailSubject from './ticket/TicketEmailSubject';
import TicketInfoHeader from './ticket/TicketInfoHeader';
import TicketCreateForm from './ticket/TicketCreateForm';
import TicketThreadView from './ticket/TicketThreadView';
import TicketEditForm from './ticket/TicketEditForm';
import TicketResolutionSection from './ticket/TicketResolutionSection';
import TicketSidebar from './ticket/TicketSidebar';
import TicketModalFooter from './ticket/TicketModalFooter';

interface TicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  ticket?: Ticket | null;
  isCreating?: boolean;
  onSubmit: (ticketData: any) => void;
  prefillData?: Partial<Ticket> | null;
}

interface AiSuggestion {
  suggestion: string;
}

/**
 * Komponen modal utama untuk menampilkan dan mengedit tiket
 * Menggunakan arsitektur komponen yang lebih modular
 */
const TicketModal: React.FC<TicketModalProps> = ({ 
  isOpen, 
  onClose, 
  ticket, 
  isCreating = false, 
  onSubmit,
  prefillData 
}) => {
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
   * Effect untuk mengisi form data saat modal dibuka
   */
  useEffect(() => {
    if (isOpen) {
      if (isCreating && prefillData) {
        setFormData({
          customerName: prefillData.customerName || '',
          customerNumber: prefillData.customerNumber || '',
          category: prefillData.category || '',
          issueDescription: prefillData.issueDescription || '',
          status: prefillData.status || TicketStatus.OPEN,
          priority: prefillData.priority || Priority.MEDIUM
        });
      } else if (ticket) {
        setFormData({
          customerName: ticket.customerName,
          customerNumber: ticket.customerNumber,
          category: ticket.category || '',
          issueDescription: ticket.issueDescription,
          status: ticket.status,
          priority: ticket.priority
        });
      } else {
        setFormData({
          customerName: '',
          customerNumber: '',
          category: '',
          issueDescription: '',
          status: TicketStatus.OPEN,
          priority: Priority.MEDIUM
        });
      }
      setResolutionText('');
      setNewMessage('');
      setAiSuggestion(null);
      setErrorAi(null);
    }
  }, [isOpen, ticket, isCreating, prefillData]);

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
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const submitData = {
      ...formData,
      resolution: resolutionText.trim() ? resolutionText : undefined,
      newMessage: newMessage.trim() ? newMessage : undefined
    };
    
    onSubmit(submitData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-[96vw] h-[96vh] flex flex-col overflow-hidden">
        {/* Header */}
        <TicketModalHeader isCreating={isCreating} onClose={onClose} />
        
        {/* Informasi Tiket */}
        <TicketInfoHeader ticket={ticket} isCreating={isCreating} />
        
        {/* Email Subject */}
        <TicketEmailSubject ticket={ticket} isCreating={isCreating} />
        
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
          <div className="flex-1 flex overflow-hidden">
            {/* Email-style Main Content */}
            <div className="flex-1 flex flex-col">
              {/* Email Message Body */}
              <div className="flex-1 p-6 overflow-y-auto">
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

            {/* Email-style Right Sidebar */}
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
          
          {/* Email-style Footer */}
          <TicketModalFooter
            isCreating={isCreating}
            isTicketClosed={isTicketClosed}
            newMessage={newMessage}
            onClose={onClose}
          />
        </form>
      </div>
    </div>
  );
};

export default TicketModal;