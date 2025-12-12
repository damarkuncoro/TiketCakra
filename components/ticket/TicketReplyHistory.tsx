import React, { useState } from 'react';
import { Icon } from '../layout/Icon';
import { TicketHistory, HistoryType } from '../../types';

interface TicketReplyHistoryProps {
  history: TicketHistory[];
  customerName: string;
  ticketId: string;
  issueDescription?: string;
  category?: string;
  customerNumber?: string;
  createdAt?: string;
  onViewCustomer?: (customerNumber: string) => void;
}

/**
 * Komponen untuk menampilkan riwayat balasan tiket dalam format email thread
 * Menampilkan komunikasi antara customer service dan pelanggan
 */
const TicketReplyHistory: React.FC<TicketReplyHistoryProps> = ({
  history,
  customerName,
  ticketId,
  issueDescription,
  category,
  customerNumber,
  createdAt,
  onViewCustomer
}) => {
  console.log('history', history);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [showAllHistory, setShowAllHistory] = useState(false);

  /**
   * Filter riwayat untuk menampilkan hanya komunikasi (pesan)
   */
  const communicationHistory = history.filter(item => 
    item.type === HistoryType.MESSAGE
  );

  /**
   * Urutkan riwayat berdasarkan timestamp (terbaru di atas)
   */
  const sortedHistory = [...communicationHistory].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  /**
   * Tampilkan hanya 3 item terakhir jika tidak expanded
   */
  const displayedHistory = showAllHistory ? sortedHistory : sortedHistory.slice(0, 3);

  /**
   * Toggle expand untuk item tertentu
   */
  const toggleExpand = (itemId: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedItems(newExpanded);
  };

  /**
   * Dapatkan inisial dari nama
   */
  const getInitials = (name: string): string => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  /**
   * Dapatkan warna avatar berdasarkan tipe
   */
  const getAvatarColor = (type: HistoryType): string => {
    switch (type) {
      case HistoryType.MESSAGE:
        return 'bg-blue-500';
      case HistoryType.LOG:
        return 'bg-gray-500';
      default:
        return 'bg-gray-500';
    }
  };

  /**
   * Dapatkan nama pengirim berdasarkan tipe
   */
  const getSenderName = (item: TicketHistory): string => {
    if (item.changedBy.toLowerCase().includes('customer') || item.changedBy.toLowerCase().includes('pelanggan')) {
      return customerName;
    }
    return item.changedBy || 'Customer Service';
  };

  /**
   * Dapatkan label tipe pesan
   */
  const getMessageTypeLabel = (type: HistoryType): string => {
    switch (type) {
      case HistoryType.MESSAGE:
        return 'Pesan';
      case HistoryType.LOG:
        return 'Log Aktivitas';
      default:
        return 'Komunikasi';
    }
  };

  /**
   * Truncate teks untuk preview
   */
  const truncateText = (text: string, maxLength: number = 150): string => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  /**
   * Format timestamp untuk tampilan email
   */
  const formatEmailTimestamp = (timestamp: string): string => {
    return new Date(timestamp).toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Icon name="fas fa-history" className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Riwayat Komunikasi
          </h3>
          <span className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 text-xs px-2 py-1 rounded-full">
            {communicationHistory.length} pesan
          </span>
        </div>
        
        {communicationHistory.length > 3 && (
          <button
            onClick={() => setShowAllHistory(!showAllHistory)}
            className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200 transition-colors"
          >
            {showAllHistory ? 'Tampilkan Lebih Sedikit' : `Tampilkan Semua (${communicationHistory.length})`}
          </button>
        )}
      </div>

      {/* Pesan Awal dari Pelanggan */}
      {issueDescription && (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden mb-4">
          <div className="p-4 border-b border-gray-100 dark:border-gray-700">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                {getInitials(customerName)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
                      {customerName}
                    </h4>
                    <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 rounded-full">
                      Pesan Awal
                    </span>
                  </div>
                  <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
                    <span title={createdAt ? new Date(createdAt).toLocaleString('id-ID') : ''}>
                      {createdAt ? formatEmailTimestamp(createdAt) : ''}
                    </span>
                  </div>
                </div>
                <div className="mt-1">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    <span className="font-medium">Dari:</span> 
                    {onViewCustomer && customerNumber ? (
                      <button 
                        onClick={() => onViewCustomer(customerNumber)}
                        className="text-blue-600 dark:text-blue-400 hover:underline ml-1"
                      >
                        {customerName}
                      </button>
                    ) : (
                      <span className="ml-1">{customerName}</span>
                    )}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    <span className="font-medium">Kepada:</span> Customer Service
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    <span className="font-medium">Subjek:</span> {category || 'Keluhan Pelanggan'} - #{ticketId.slice(-8).toUpperCase()}
                  </p>
                  {customerNumber && (
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      <span className="font-medium">No. Pelanggan:</span> 
                      {onViewCustomer ? (
                        <button 
                          onClick={() => onViewCustomer(customerNumber)}
                          className="text-blue-600 dark:text-blue-400 hover:underline ml-1"
                        >
                          {customerNumber}
                        </button>
                      ) : (
                        <span className="ml-1">{customerNumber}</span>
                      )}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="p-4">
            <div className="prose prose-sm max-w-none dark:prose-invert">
              <div className="whitespace-pre-wrap text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
                {issueDescription}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Riwayat Komunikasi */}
      <div className="space-y-3">
        {communicationHistory.length === 0 ? (
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6 text-center">
            <Icon name="fas fa-comments" className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">
              Belum ada balasan untuk tiket ini
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
              Balasan dari customer service akan muncul di sini
            </p>
          </div>
        ) : (
          displayedHistory.map((item, index) => {
            const isExpanded = expandedItems.has(item.timestamp);
            const senderName = getSenderName(item);
          const isLongContent = item.content.length > 150;
          
          return (
            <div
              key={`${item.timestamp}-${index}`}
              className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
            >
              {/* Header Pesan */}
              <div className="p-4 border-b border-gray-100 dark:border-gray-700">
                <div className="flex items-start space-x-3">
                  {/* Avatar */}
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-semibold ${getAvatarColor(item.type)}`}>
                    {getInitials(senderName)}
                  </div>
                  
                  {/* Info Pengirim */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
                          {senderName}
                        </h4>
                        <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400 rounded-full">
                          {getMessageTypeLabel(item.type)}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
                        <span title={new Date(item.timestamp).toLocaleString('id-ID')}>
                          {new Date(item.timestamp).toLocaleDateString('id-ID', { 
                            day: 'numeric', 
                            month: 'short', 
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </div>
                    
                    {/* Subject/Preview */}
                    <div className="mt-1">
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Re: Tiket #{ticketId.slice(-8).toUpperCase()}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Konten Pesan */}
              <div className="p-4">
                <div className="prose prose-sm max-w-none dark:prose-invert">
                  {isExpanded || !isLongContent ? (
                    <div className="whitespace-pre-wrap text-gray-900 dark:text-gray-100">
                      {item.content}
                    </div>
                  ) : (
                    <div className="whitespace-pre-wrap text-gray-900 dark:text-gray-100">
                      {truncateText(item.content)}
                    </div>
                  )}
                </div>
                
                {/* Toggle Expand Button */}
                {isLongContent && (
                  <button
                    onClick={() => toggleExpand(item.timestamp)}
                    className="mt-3 text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200 transition-colors flex items-center space-x-1"
                  >
                    <span>{isExpanded ? 'Tampilkan Lebih Sedikit' : 'Tampilkan Selengkapnya'}</span>
                    <Icon 
                      name={isExpanded ? 'fas fa-chevron-up' : 'fas fa-chevron-down'} 
                      className="w-3 h-3" 
                    />
                  </button>
                )}
              </div>
              
              {/* Footer dengan Actions */}
              <div className="px-4 py-3 bg-gray-50 dark:bg-gray-900 border-t border-gray-100 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                    <span>ID: {item.timestamp}</span>
                    <span>•</span>
                    <span>{new Date(item.timestamp).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short', 
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}</span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors flex items-center space-x-1">
                      <Icon name="fas fa-reply" className="w-3 h-3" />
                      <span>Balas</span>
                    </button>
                    <button className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors flex items-center space-x-1">
                      <Icon name="fas fa-share" className="w-3 h-3" />
                      <span>Forward</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })
        )}
      </div>
      
      {/* Show More Button */}
      {!showAllHistory && communicationHistory.length > 3 && (
        <div className="text-center pt-4">
          <button
            onClick={() => setShowAllHistory(true)}
            className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200 transition-colors flex items-center space-x-2 mx-auto"
          >
            <Icon name="fas fa-chevron-down" className="w-4 h-4" />
            <span>Tampilkan {communicationHistory.length - 3} pesan lainnya</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default TicketReplyHistory;