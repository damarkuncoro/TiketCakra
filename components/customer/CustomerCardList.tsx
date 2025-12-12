import React from 'react';
import { Customer, Ticket } from '../../types';
import CustomerCard from './CustomerCard';
import EmptyState from './EmptyState';

interface CustomerCardListProps {
  customers: Customer[];
  allTickets?: Ticket[];
  onViewDetails: (customer: Customer) => void;
}

/**
 * Komponen daftar kartu pelanggan untuk tampilan mobile
 * Bertanggung jawab untuk menampilkan daftar pelanggan dalam format kartu
 */
const CustomerCardList: React.FC<CustomerCardListProps> = ({ customers, allTickets = [], onViewDetails }) => {
  return (
    <div className="md:hidden space-y-3">
      {customers.length > 0 ? (
        customers.map(customer => (
          <CustomerCard
            key={customer.id}
            customer={customer}
            allTickets={allTickets}
            onViewDetails={onViewDetails}
          />
        ))
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8">
          <EmptyState />
        </div>
      )}
    </div>
  );
};

export default CustomerCardList;