import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Ticket, HistoryType } from '../../types';
import { TicketSaveData } from '../../App';
import { useTicket } from '../../lib/hooks';
import TicketInfoHeader from './TicketInfoHeader';
import SidebarContainer from './SidebarContainer';
import TicketEmailSubject from './TicketEmailSubject';
import TicketReplyInterface from './TicketReplyInterface';
import TicketModalFooter from './TicketModalFooter';
import { Icon } from '../Icon';

interface TicketDetailPageProps {
  onSave: (ticketData: TicketSaveData & { ticketId?: string }) => Promise<void>;
  theme: string;
  onToggleTheme: () => void;
  onViewCustomer?: (customerNumber: string) => void;
}

/**
 * Halaman detail tiket yang menggantikan modal tiket
 */
const TicketDetailPage: React.FC<TicketDetailPageProps> = ({
  onSave,
  theme,
  onToggleTheme,
  onViewCustomer
}) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [newMessage, setNewMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Gunakan hook useTicket untuk memuat data tiket lengkap dengan history
  const { ticket, loading: isLoading, error, addHistory } = useTicket(id || null);

  /**
   * Fungsi untuk kembali ke halaman sebelumnya
   */
  const handleBack = () => {
    navigate(-1);
  };

  /**
   * Fungsi untuk menyimpan perubahan tiket
   */
  const handleSave = async () => {
    if (!ticket) return;

    console.log('handleSave called with newMessage:', newMessage);
    console.log('ticket:', ticket);

    setIsSaving(true);
    try {
      const ticketData: TicketSaveData & { ticketId?: string } = {
        customerName: ticket.customerName,
        customerNumber: ticket.customerNumber,
        issueDescription: ticket.issueDescription,
        priority: ticket.priority,
        status: ticket.status,
        category: ticket.category,
        newMessage: newMessage.trim() || undefined,
        ticketId: ticket.id
      };

      console.log('Calling onSave with ticketData:', ticketData);
      await onSave(ticketData);
      console.log('onSave completed successfully');
      setNewMessage('');
    } catch (error) {
      console.error('Error saving ticket:', error);
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Fungsi untuk mengirim balasan tiket
   */
  const handleSendReply = async () => {
    if (!newMessage.trim() || !ticket) return;
    
    console.log('handleSendReply called with newMessage:', newMessage);
    setIsSaving(true);
    try {
      await addHistory({
         changedBy: 'admin', // TODO: Ambil dari context user yang sedang login
         type: HistoryType.MESSAGE,
         content: newMessage.trim()
       });
      console.log('Message sent successfully');
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setIsSaving(false);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Memuat tiket...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 mb-4">
            <Icon name="fas fa-exclamation-triangle" className="w-16 h-16 mx-auto" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Terjadi Kesalahan</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">{error}</p>
          <button
            onClick={handleBack}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Kembali
          </button>
        </div>
      </div>
    );
  }

  // Ticket not found
  if (!ticket) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 mb-4">
            <Icon name="fas fa-exclamation-triangle" className="w-16 h-16 mx-auto" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Tiket Tidak Ditemukan</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Tiket dengan ID {id} tidak dapat ditemukan.</p>
          <button
            onClick={handleBack}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Kembali
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      {/* Header dengan tombol kembali */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={handleBack}
              className="flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
            >
              <Icon name="fas fa-arrow-left" className="w-5 h-5 mr-2" />
              Kembali
            </button>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
              Detail Tiket #{ticket.ticketNumber}
            </h1>
          </div>
          <button
            onClick={onToggleTheme}
            className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            <Icon 
              name={theme === 'light' ? 'fas fa-moon' : 'fas fa-sun'} 
              className="w-5 h-5 text-gray-600 dark:text-gray-400" 
            />
          </button>
        </div>
      </div>

      {/* Konten utama */}
      <div className="flex min-h-[calc(100vh-80px)]">
        {/* Panel utama */}
        <div className="flex-1 flex flex-col">
          {/* Info header tiket */}
          <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <TicketInfoHeader ticket={ticket} />
          </div>

          {/* Konten tiket - Interface Email */}
          <div className="flex-1 p-6">
            <TicketReplyInterface
              ticket={ticket}
              newMessage={newMessage}
              onMessageChange={setNewMessage}
              onSendReply={handleSendReply}
              isSending={isSaving}
              isTicketClosed={ticket.status === 'CLOSED'}
              onViewCustomer={onViewCustomer}
            />
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-80 border-l border-gray-200 dark:border-gray-700">
          <SidebarContainer
            ticket={ticket}
            newMessage={newMessage}
            onMessageChange={setNewMessage}
            enableQuickActions={true}
            enableActivityHistory={true}
          />
        </div>
      </div>
    </div>
  );
};

export default TicketDetailPage;