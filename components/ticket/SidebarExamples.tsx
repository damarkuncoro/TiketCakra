import React from 'react';
import { Ticket } from '../../types';
import TicketSidebar from './TicketSidebar';

interface AiSuggestion {
  suggestion: string;
}

interface SidebarExamplesProps {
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
}

/**
 * Contoh penggunaan TicketSidebar dengan berbagai konfigurasi
 * Mendemonstrasikan fleksibilitas enable/disable panel
 */
const SidebarExamples: React.FC<SidebarExamplesProps> = (props) => {
  return (
    <div className="space-y-8">
      {/* Contoh 1: Sidebar lengkap (default) */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Sidebar Lengkap (Default)</h3>
        <TicketSidebar {...props} />
      </div>

      {/* Contoh 2: Hanya AI Assistant */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Hanya AI Assistant</h3>
        <TicketSidebar 
          {...props} 
          enableQuickActions={true}
          enableActivityHistory={false}
        />
      </div>

      {/* Contoh 3: Hanya Activity History */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Hanya Activity History</h3>
        <TicketSidebar 
          {...props} 
          enableQuickActions={false}
          enableActivityHistory={true}
        />
      </div>

      {/* Contoh 4: Sidebar disabled (tidak akan render) */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Sidebar Disabled</h3>
        <TicketSidebar 
          {...props} 
          enableQuickActions={false}
          enableActivityHistory={false}
        />
        <p className="text-gray-500 text-sm">Sidebar tidak akan muncul karena semua panel disabled</p>
      </div>
    </div>
  );
};

export default SidebarExamples;

/**
 * Contoh penggunaan dalam komponen lain:
 * 
 * // Sidebar lengkap
 * <TicketSidebar {...props} />
 * 
 * // Hanya AI Assistant untuk mode sederhana
 * <TicketSidebar 
 *   {...props} 
 *   enableQuickActions={true}
 *   enableActivityHistory={false}
 * />
 * 
 * // Hanya Activity History untuk mode read-only
 * <TicketSidebar 
 *   {...props} 
 *   enableQuickActions={false}
 *   enableActivityHistory={true}
 * />
 * 
 * // Tanpa sidebar untuk mode minimal
 * <TicketSidebar 
 *   {...props} 
 *   enableQuickActions={false}
 *   enableActivityHistory={false}
 * />
 */