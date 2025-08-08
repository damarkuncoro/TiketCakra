import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Ticket } from '../../types';
import { TicketSaveData } from '../../App';
import TicketInfoHeader from './TicketInfoHeader';
import SidebarContainer from './SidebarContainer';
import TicketEmailSubject from './TicketEmailSubject';
import TicketThreadView from './TicketThreadView';
import TicketModalFooter from './TicketModalFooter';
import { Icon } from '../Icon';

interface TicketDetailPageProps {
  tickets: Ticket[];
  onSave: (ticketData: TicketSaveData) => Promise<void>;
  theme: string;
  onToggleTheme: () => void;
}

/**
 * Halaman detail tiket yang menggantikan modal tiket
 */
const TicketDetailPage: React.FC<TicketDetailPageProps> = ({
  tickets,
  onSave,
  theme,
  onToggleTheme
}) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [newMessage, setNewMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Cari tiket berdasarkan ID
  useEffect(() => {
    console.log('TicketDetailPage useEffect triggered with ID:', id);
    if (id && tickets.length > 0) {
      console.log('Tickets available:', tickets);
      console.log(tickets.find(t => t.id === id));
      const foundTicket = tickets.find(t => t.id === id);
      console.log('Found ticket:', foundTicket);
      setTicket(foundTicket || null);
      setIsLoading(false);
    }
  }, [id, tickets]);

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

    setIsSaving(true);
    try {
      const ticketData: TicketSaveData = {
        customerName: ticket.customerName,
        customerNumber: ticket.customerNumber,
        issueDescription: ticket.issueDescription,
        priority: ticket.priority,
        status: ticket.status,
        category: ticket.category,
        newMessage: newMessage.trim() || undefined
      };

      await onSave(ticketData);
      setNewMessage('');
    } catch (error) {
      console.error('Error saving ticket:', error);
    } finally {
      setIsSaving(false);
    }
  };

  // Loading state
  if (isLoading) {
    console.log('Loading ticket with ID:', id);
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Memuat tiket...</p>
        </div>
      </div>
    );
  }

  // Ticket not found
  if (!ticket) {
    console.log('Ticket not found with ID:', id);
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
      <div className="flex h-[calc(100vh-80px)]">
        {/* Panel utama */}
        <div className="flex-1 flex flex-col">
          {/* Info header tiket */}
          <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <TicketInfoHeader ticket={ticket} />
          </div>

          {/* Konten tiket */}
          <div className="flex-1 overflow-hidden">
            <form className="h-full flex flex-col">
              {/* Email subject dan thread */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <TicketEmailSubject ticket={ticket} />
                <TicketThreadView ticket={ticket} />
              </div>

              {/* Footer dengan tombol aksi */}
              <div className="flex-shrink-0">
                <TicketModalFooter
                  isCreating={false}
                  isTicketClosed={ticket.status === 'CLOSED'}
                  newMessage={newMessage}
                  onClose={handleBack}
                  onSubmit={handleSave}
                  isSaving={isSaving}
                />
              </div>
            </form>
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