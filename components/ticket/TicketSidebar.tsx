import React from 'react';
import { Ticket } from '../../types';
import SidebarContainer from './SidebarContainer';

interface AiSuggestion {
  suggestion: string;
}

interface TicketSidebarProps {
  ticket: Ticket | null;
  isCreating: boolean;
  isTicketClosed: boolean;
  formData: { issueDescription: string };
  isLoadingAi: boolean;
  errorAi: string | null;
  aiSuggestion: AiSuggestion | null;
  newMessage: string;
  onGetAiSuggestion: () => void;
  onApplySuggestion: () => void;
  onNewMessageChange: (value: string) => void;
  historyFeedRef: React.RefObject<HTMLDivElement>;
  // Konfigurasi enable/disable untuk panel-panel
  enableQuickActions?: boolean;
  enableActivityHistory?: boolean;
}

/**
 * Komponen sidebar kanan untuk modal tiket
 * Menggunakan arsitektur modular dengan panel-panel yang dapat di-enable/disable
 */
const TicketSidebar: React.FC<TicketSidebarProps> = ({
  ticket,
  isCreating,
  isTicketClosed,
  formData,
  isLoadingAi,
  errorAi,
  aiSuggestion,
  newMessage,
  onGetAiSuggestion,
  onApplySuggestion,
  onNewMessageChange,
  historyFeedRef,
  enableQuickActions = true,
  enableActivityHistory = true
}) => {
  return (
    <SidebarContainer
      ticket={ticket}
      isCreating={isCreating}
      isTicketClosed={isTicketClosed}
      formData={formData}
      isLoadingAi={isLoadingAi}
      errorAi={errorAi}
      aiSuggestion={aiSuggestion}
      newMessage={newMessage}
      onGetAiSuggestion={onGetAiSuggestion}
      onApplySuggestion={onApplySuggestion}
      onNewMessageChange={onNewMessageChange}
      historyFeedRef={historyFeedRef}
      enableQuickActions={enableQuickActions}
      enableActivityHistory={enableActivityHistory}
    />
  );
};

export default TicketSidebar;