import React from 'react';
import { Ticket, TicketHistory, HistoryType } from '../../types';
import { Icon } from '../layout/Icon';

interface ActivityHistoryPanelProps {
  ticket: Ticket | null;
  isCreating: boolean;
  isTicketClosed: boolean;
  newMessage: string;
  onNewMessageChange: (value: string) => void;
  historyFeedRef: React.RefObject<HTMLDivElement>;
  enabled?: boolean;
}

/**
 * Panel aktivitas dan riwayat tiket
 * Menampilkan history dan form untuk menambah catatan
 * Dapat di-enable/disable sesuai kebutuhan
 */
const ActivityHistoryPanel: React.FC<ActivityHistoryPanelProps> = ({
  ticket,
  isCreating,
  isTicketClosed,
  newMessage,
  onNewMessageChange,
  historyFeedRef,
  enabled = true
}) => {
  if (!enabled || isCreating) return null;

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Aktivitas & Catatan</h3>
      </div>
      
      <div ref={historyFeedRef} className="flex-1 overflow-y-auto p-4 space-y-3">
        {ticket?.history?.map((item: TicketHistory, index) => {
          if (item.type === HistoryType.MESSAGE) {
            return (
              <div key={index} className="flex items-start space-x-2">
                <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <Icon name="fas fa-user" className="w-3 h-3 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                    <p className="text-xs text-gray-800 dark:text-gray-200 break-words">{item.content}</p>
                  </div>
                  <div className="flex items-center mt-1 text-xs text-gray-500 dark:text-gray-400">
                    <span className="font-medium">{item.changedBy}</span>
                    <span className="mx-1">•</span>
                    <span>{new Date(item.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              </div>
            )
          }
          return (
            <div key={index} className="flex items-center space-x-2 py-1">
              <div className="flex-grow border-t border-gray-300 dark:border-gray-600"></div>
              <div className="flex items-center space-x-1 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                <Icon name="fas fa-info-circle" className="h-2 w-2 text-blue-500" />
                <span className="text-xs text-gray-600 dark:text-gray-400">
                  {item.content} oleh <strong>{item.changedBy}</strong>
                </span>
              </div>
              <div className="flex-grow border-t border-gray-300 dark:border-gray-600"></div>
            </div>
          )
        })}
      </div>
      
      {!isTicketClosed && (
        <div className="p-3 border-t border-gray-200 dark:border-gray-700">
          <div className="space-y-2">
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">Tambah Catatan</label>
            <textarea
              value={newMessage}
              onChange={(e) => onNewMessageChange(e.target.value)}
              placeholder="Tulis catatan..."
              rows={2}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-2 py-1 text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ActivityHistoryPanel;