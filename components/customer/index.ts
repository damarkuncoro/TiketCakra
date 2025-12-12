/**
 * Export semua komponen customer untuk memudahkan import
 * Menerapkan prinsip DRY dengan centralized exports
 */

// Main components
export { default as CustomerForm } from './CustomerForm';
export { default as CustomerCard } from './CustomerCard';
export { default as CustomerCardList } from './CustomerCardList';
export { default as CustomersTable } from './CustomersTable';
export { default as SearchFilter } from './SearchFilter';
export { default as EmptyState } from './EmptyState';
export { default as CustomerManagement } from './CustomerManagement';
export { default as CustomersPage } from './CustomersPage';
export { default as NewCustomers } from './NewCustomers';
export { default as EditCustomers } from './EditCustomers';
export { default as CustomerProfile } from './CustomerProfile';

// Reusable components
export * from './components';

// Utilities
export * from './utils/customerUtils';

// Hooks
export { useCustomerModal } from './useCustomerModal';
export { useCustomerSearch } from './useCustomerSearch';