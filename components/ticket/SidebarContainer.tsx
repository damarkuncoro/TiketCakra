import React from 'react';
import { Ticket } from '../../types';
import QuickActionsPanel from './QuickActionsPanel';
import ActivityHistoryPanel from './ActivityHistoryPanel';

interface AiSuggestion {
  suggestion: string;
}

interface SidebarContainerProps {
  ticket: Ticket | null;
  newMessage: string;
  onMessageChange: (value: string) => void;
  // Props opsional untuk QuickActionsPanel
  isCreating?: boolean;
  isTicketClosed?: boolean;
  formData?: { issueDescription: string };
  isLoadingAi?: boolean;
  errorAi?: string | null;
  aiSuggestion?: AiSuggestion | null;
  onGetAiSuggestion?: () => void;
  onApplySuggestion?: () => void;
  historyFeedRef?: React.RefObject<HTMLDivElement>;
  // Konfigurasi enable/disable untuk setiap panel
  enableQuickActions?: boolean;
  enableActivityHistory?: boolean;
}

/**
 * Container sidebar yang menggabungkan panel-panel kecil
 * Setiap panel dapat di-enable/disable secara terpisah
 */
const SidebarContainer: React.FC<SidebarContainerProps> = ({
  ticket,
  newMessage,
  onMessageChange,
  isCreating = false,
  isTicketClosed = false,
  formData = { issueDescription: '' },
  isLoadingAi = false,
  errorAi = null,
  aiSuggestion = null,
  onGetAiSuggestion = () => {},
  onApplySuggestion = () => {},
  historyFeedRef,
  enableQuickActions = true,
  enableActivityHistory = true
}) => {
  // Jika semua panel disabled, jangan render sidebar
  if (!enableQuickActions && !enableActivityHistory) {
    return null;
  }

  return (
    <div className="w-80 bg-gray-50 dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 flex flex-col">
      {/* Panel Tindakan Cepat (AI Assistant) */}
      <QuickActionsPanel
        formData={formData}
        isLoadingAi={isLoadingAi}
        errorAi={errorAi}
        aiSuggestion={aiSuggestion}
        onGetAiSuggestion={onGetAiSuggestion}
        onApplySuggestion={onApplySuggestion}
        enabled={enableQuickActions}
      />

      {/* Panel Aktivitas & Riwayat */}
      <ActivityHistoryPanel
        ticket={ticket}
        isCreating={isCreating}
        isTicketClosed={isTicketClosed}
        newMessage={newMessage}
        onNewMessageChange={onMessageChange}
        historyFeedRef={historyFeedRef}
        enabled={enableActivityHistory}
      />
    </div>
  );
};

export default SidebarContainer;