import React, { useState, useRef, useEffect } from 'react';
import { Ticket, TicketHistory, HistoryType } from '../../types';
import { Icon } from '../layout/Icon';
import TicketReplyTemplates from './TicketReplyTemplates';
import TicketReplyHistory from './TicketReplyHistory';

interface TicketReplyInterfaceProps {
  ticket: Ticket | null;
  newMessage: string;
  onMessageChange: (value: string) => void;
  onSendReply: () => void;
  isSending?: boolean;
  isTicketClosed?: boolean;
  onViewCustomer?: (customerNumber: string) => void;
}

/**
 * Interface balasan tiket yang menyerupai email client
 * Menampilkan thread komunikasi dan editor balasan
 */
const TicketReplyInterface: React.FC<TicketReplyInterfaceProps> = ({
  ticket,
  newMessage,
  onMessageChange,
  onSendReply,
  isSending = false,
  isTicketClosed = false,
  onViewCustomer
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showCcBcc, setShowCcBcc] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  /**
   * Auto-resize textarea berdasarkan konten
   */
  useEffect(() => {
    console.log('newMessage:', newMessage);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [newMessage]);

  /**
   * Format timestamp untuk tampilan email
   */
  const formatEmailTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString('id-ID', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } else {
      return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  /**
   * Mendapatkan inisial nama untuk avatar
   */
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  /**
   * Handle keyboard shortcuts
   */
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey && e.key === 'Enter') {
      e.preventDefault();
      if (newMessage.trim() && !isSending && !isTicketClosed) {
        onSendReply();
      }
    }
  };

  /**
   * Handle pemilihan template
   */
  const handleSelectTemplate = (templateContent: string) => {
    onMessageChange(templateContent);
    setIsExpanded(true);
    // Focus ke textarea setelah template dipilih
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(templateContent.length, templateContent.length);
      }
    }, 100);
  };

  if (!ticket) {
    return null;
  }

  // Filter pesan dari history
  const messages = ticket.history?.filter(item => item.type === HistoryType.MESSAGE) || [];
  const logs = ticket.history?.filter(item => item.type === HistoryType.LOG) || [];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
      {/* Header Email */}
      <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Icon name="fas fa-envelope" className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Tiket #{ticket.id.slice(-8).toUpperCase()}
            </h3>
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
              ticket.status === 'OPEN' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
              ticket.status === 'IN_PROGRESS' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
              'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
            }`}>
              {ticket.status}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
              title={isExpanded ? 'Collapse' : 'Expand'}
            >
              <Icon name={isExpanded ? 'fas fa-compress-alt' : 'fas fa-expand-alt'} className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Thread Komunikasi */}
      <div className="transition-all duration-300">
        <TicketReplyHistory 
          history={ticket.history || []}
          customerName={ticket.customerName}
          ticketId={ticket.id}
          issueDescription={ticket.issueDescription}
          category={ticket.category}
          customerNumber={ticket.customerNumber}
          createdAt={ticket.createdAt}
          onViewCustomer={onViewCustomer}
        />
      </div>

      {/* Composer Balasan */}
      {!isTicketClosed && (
        <div className="border-t border-gray-200 dark:border-gray-700">
          {/* Header Composer */}
          <div className="px-6 py-3 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Balas</span>
                <button
                  onClick={() => setShowCcBcc(!showCcBcc)}
                  className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  {showCcBcc ? 'Sembunyikan' : 'Cc/Bcc'}
                </button>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-gray-500 dark:text-gray-400">Ctrl+Enter untuk kirim</span>
              </div>
            </div>
          </div>

          {/* Form Balasan */}
          <div className="p-6">
            {/* Header Email Fields */}
            <div className="space-y-3 mb-4">
              <div className="flex items-center space-x-3">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 w-16">Kepada:</label>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {ticket.customerName} &lt;{ticket.customerNumber}@customer.com&gt;
                </span>
              </div>
              
              {showCcBcc && (
                <>
                  <div className="flex items-center space-x-3">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 w-16">Cc:</label>
                    <input
                      type="text"
                      placeholder="Tambahkan penerima Cc"
                      className="flex-1 text-sm border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                    />
                  </div>
                  <div className="flex items-center space-x-3">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 w-16">Bcc:</label>
                    <input
                      type="text"
                      placeholder="Tambahkan penerima Bcc"
                      className="flex-1 text-sm border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                    />
                  </div>
                </>
              )}
              
              <div className="flex items-center space-x-3">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 w-16">Subjek:</label>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Re: {ticket.category || 'Keluhan Pelanggan'} - #{ticket.id.slice(-8).toUpperCase()}
                </span>
              </div>
            </div>

            {/* Editor Pesan */}
            <div className="border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden">
              {/* Toolbar */}
              <div className="bg-gray-50 dark:bg-gray-900 px-4 py-2 border-b border-gray-300 dark:border-gray-600">
                <div className="flex items-center space-x-2">
                  <button className="p-1 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 transition-colors">
                    <Icon name="fas fa-bold" className="w-4 h-4" />
                  </button>
                  <button className="p-1 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 transition-colors">
                    <Icon name="fas fa-italic" className="w-4 h-4" />
                  </button>
                  <button className="p-1 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 transition-colors">
                    <Icon name="fas fa-underline" className="w-4 h-4" />
                  </button>
                  <div className="w-px h-4 bg-gray-300 dark:bg-gray-600 mx-2"></div>
                  <button className="p-1 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 transition-colors">
                    <Icon name="fas fa-list-ul" className="w-4 h-4" />
                  </button>
                  <button className="p-1 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 transition-colors">
                    <Icon name="fas fa-list-ol" className="w-4 h-4" />
                  </button>
                  <div className="w-px h-4 bg-gray-300 dark:bg-gray-600 mx-2"></div>
                  <button className="p-1 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 transition-colors">
                    <Icon name="fas fa-paperclip" className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              {/* Text Area */}
              <textarea
                ref={textareaRef}
                value={newMessage}
                onChange={(e) => onMessageChange(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Tulis balasan Anda..."
                className="w-full min-h-[120px] max-h-[300px] p-4 text-sm border-0 focus:ring-0 focus:outline-none resize-none dark:bg-gray-800 dark:text-white"
              />
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-between mt-4">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setShowTemplates(true)}
                  className="flex items-center space-x-2 text-sm text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 transition-colors"
                  title="Gunakan Template"
                >
                  <Icon name="fas fa-file-alt" className="w-4 h-4" />
                  <span>Template</span>
                </button>
                <button className="flex items-center space-x-2 text-sm text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 transition-colors">
                  <Icon name="fas fa-paperclip" className="w-4 h-4" />
                  <span>Lampiran</span>
                </button>
                <button className="flex items-center space-x-2 text-sm text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 transition-colors">
                  <Icon name="fas fa-smile" className="w-4 h-4" />
                  <span>Emoji</span>
                </button>
              </div>
              
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => onMessageChange('')}
                  className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={onSendReply}
                  disabled={!newMessage.trim() || isSending}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white text-sm font-medium rounded-lg transition-colors duration-200 flex items-center space-x-2"
                >
                  {isSending ? (
                    <>
                      <Icon name="fas fa-spinner" className="w-4 h-4 animate-spin" />
                      <span>Mengirim...</span>
                    </>
                  ) : (
                    <>
                      <Icon name="fas fa-paper-plane" className="w-4 h-4" />
                      <span>Kirim</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Status Tiket Tertutup */}
      {isTicketClosed && (
        <div className="p-6 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-center space-x-2 text-gray-600 dark:text-gray-400">
            <Icon name="fas fa-lock" className="w-4 h-4" />
            <span className="text-sm">Tiket ini telah ditutup. Tidak dapat menambahkan balasan baru.</span>
          </div>
        </div>
      )}

      {/* Template Modal */}
      <TicketReplyTemplates
        isVisible={showTemplates}
        onClose={() => setShowTemplates(false)}
        onSelectTemplate={handleSelectTemplate}
      />
    </div>
  );
};

export default TicketReplyInterface;