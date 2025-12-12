import React from 'react';
import { Icon } from '../../layout/Icon';

interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
  variant?: 'danger' | 'warning' | 'info';
  children?: React.ReactNode;
}

/**
 * Komponen modal konfirmasi yang dapat digunakan kembali
 * Mengikuti prinsip DRY dan SRP
 */
const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  title,
  message,
  confirmText = 'Konfirmasi',
  cancelText = 'Batal',
  onConfirm,
  onCancel,
  loading = false,
  variant = 'danger',
  children
}) => {
  if (!isOpen) return null;

  const variantStyles = {
    danger: {
      icon: 'fas fa-exclamation-triangle',
      iconColor: 'text-red-600',
      buttonColor: 'bg-red-600 hover:bg-red-700'
    },
    warning: {
      icon: 'fas fa-exclamation-triangle',
      iconColor: 'text-yellow-600',
      buttonColor: 'bg-yellow-600 hover:bg-yellow-700'
    },
    info: {
      icon: 'fas fa-info-circle',
      iconColor: 'text-blue-600',
      buttonColor: 'bg-blue-600 hover:bg-blue-700'
    }
  };

  const styles = variantStyles[variant];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-md">
        <div className="p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="flex-shrink-0">
              <Icon name={styles.icon} className={`w-8 h-8 ${styles.iconColor}`} />
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                {title}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {message}
              </p>
            </div>
          </div>
          
          {children && (
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-6">
              {children}
            </div>
          )}

          <div className="flex justify-end gap-3">
            <button
              onClick={() => {
                console.log('🔘 ConfirmationModal: Tombol "' + cancelText + '" diklik untuk modal:', title);
                onCancel();
              }}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500 transition-colors"
              disabled={loading}
            >
              {cancelText}
            </button>
            <button
              onClick={() => {
                console.log('🔘 ConfirmationModal: Tombol "' + confirmText + '" diklik untuk modal:', title, '(variant:', variant, ')');
                onConfirm();
              }}
              className={`px-4 py-2 text-white rounded-lg transition-colors flex items-center gap-2 ${styles.buttonColor}`}
              disabled={loading}
            >
              {loading && <Icon name="fas fa-spinner" className="w-4 h-4 animate-spin" />}
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;