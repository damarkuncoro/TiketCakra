import React from 'react';
import { Icon } from '../layout/Icon';

interface AiSuggestion {
  suggestion: string;
}

interface QuickActionsPanelProps {
  formData: { issueDescription: string };
  isLoadingAi: boolean;
  errorAi: string | null;
  aiSuggestion: AiSuggestion | null;
  onGetAiSuggestion: () => void;
  onApplySuggestion: () => void;
  enabled?: boolean;
}

/**
 * Panel tindakan cepat dengan AI Assistant
 * Dapat di-enable/disable sesuai kebutuhan
 */
const QuickActionsPanel: React.FC<QuickActionsPanelProps> = ({
  formData,
  isLoadingAi,
  errorAi,
  aiSuggestion,
  onGetAiSuggestion,
  onApplySuggestion,
  enabled = true
}) => {
  if (!enabled) return null;

  return (
    <div className="p-4 border-b border-gray-200 dark:border-gray-700">
      <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Tindakan Cepat</h3>
      
      <button 
        type="button" 
        onClick={onGetAiSuggestion} 
        disabled={isLoadingAi || !formData?.issueDescription?.trim()} 
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 flex items-center justify-center mb-2"
      >
        {isLoadingAi ? (
          <>
            <Icon name="fas fa-spinner" className="w-4 h-4 mr-2 animate-spin" />
            Menganalisis...
          </>
        ) : (
          <>
            <Icon name="fas fa-lightbulb" className="w-4 h-4 mr-2" />
            Saran AI
          </>
        )}
      </button>

      {errorAi && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md p-3 mt-3">
          <p className="text-xs text-red-600 dark:text-red-400 flex items-center">
            <Icon name="fas fa-exclamation-triangle" className="w-3 h-3 mr-1" />
            {errorAi}
          </p>
        </div>
      )}

      {aiSuggestion && (
        <div className="bg-white dark:bg-gray-700 p-3 rounded-md border border-blue-200 dark:border-blue-700 mt-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-blue-700 dark:text-blue-300">Saran AI</span>
            <button 
              onClick={onApplySuggestion} 
              className="text-xs bg-blue-100 hover:bg-blue-200 dark:bg-blue-900 dark:hover:bg-blue-800 text-blue-700 dark:text-blue-300 px-2 py-1 rounded transition-colors"
            >
              Terapkan
            </button>
          </div>
          <p className="text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{aiSuggestion.suggestion}</p>
        </div>
      )}
    </div>
  );
};

export default QuickActionsPanel;