import React from 'react';
import { Customer, Ticket } from '../../types';
import { Icon } from '../layout/Icon';
import { formatCurrency, formatDate, getCustomerInitials } from './utils/customerUtils';

interface CustomerCardProps {
  customer: Customer;
  allTickets?: Ticket[];
  onViewDetails: (customer: Customer) => void;
}

/**
 * Komponen kartu pelanggan untuk tampilan mobile
 * Bertanggung jawab untuk menampilkan informasi pelanggan dalam format kartu
 */
const CustomerCard: React.FC<CustomerCardProps> = ({ customer, allTickets = [], onViewDetails }) => {
  // Hitung jumlah tiket untuk customer ini
  const customerTicketCount = allTickets.filter(t => t.customerNumber === customer.customerNumber).length;
  const openTicketCount = allTickets.filter(t => 
    t.customerNumber === customer.customerNumber && 
    (t.status === 'OPEN' || t.status === 'IN_PROGRESS')
  ).length;
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 border border-gray-200 dark:border-gray-700">
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="font-medium text-gray-900 dark:text-white text-base">{customer.name}</h3>
          <p className="text-sm font-mono text-gray-500 dark:text-gray-400 mt-1">{customer.customerNumber}</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
            {customerTicketCount} tiket
          </span>
          {openTicketCount > 0 && (
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
              {openTicketCount} terbuka
            </span>
          )}
        </div>
      </div>
      <div className="flex justify-between items-center">
        <div className="text-sm text-gray-600 dark:text-gray-400">
          <span className="font-medium">Speed:</span> {customer.speed}
        </div>
        <button 
          onClick={() => onViewDetails(customer)} 
          className="text-blue-600 dark:text-blue-400 hover:underline font-medium text-sm"
        >
          Lihat Detail
        </button>
      </div>
    </div>
  );
};

export default CustomerCard;