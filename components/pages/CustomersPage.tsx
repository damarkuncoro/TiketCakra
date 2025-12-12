import React from 'react';
import { Customer, Ticket } from '@prisma/client';
import CustomerDetailModal from '../modals/CustomerDetailModal';
import SearchFilter from '../customer/SearchFilter';
import CustomersTable from '../customer/CustomersTable';
import CustomerCardList from '../customer/CustomerCardList';
import { useCustomerSearch } from '../customer/useCustomerSearch';
import { useCustomerModal } from '../customer/useCustomerModal';

interface CustomersPageProps {
  customers: Customer[];
  allTickets: Ticket[];
  onCreateTicketForCustomer: (customer: Customer) => void;
  onViewTicket?: (ticket: Ticket) => void;
}

/**
 * Komponen utama halaman pelanggan
 * Bertanggung jawab untuk mengatur layout dan koordinasi antar komponen
 */
const CustomersPage: React.FC<CustomersPageProps> = ({ customers, allTickets, onCreateTicketForCustomer, onViewTicket }) => {
  // Custom hooks untuk logika pencarian dan modal
  const { searchTerm, filteredCustomers, handleSearchChange } = useCustomerSearch(customers);
  const { 
    selectedCustomer, 
    customerTickets, 
    handleViewDetails, 
    handleCloseModal, 
    handleCreateAndClose 
  } = useCustomerModal(allTickets);

  // Handler untuk create ticket dengan closure
  const handleCreateTicket = (customer: Customer) => {
    handleCreateAndClose(customer, onCreateTicketForCustomer);
  };

  return (
    <>
      <div className="space-y-6">
        {/* Search Filter Component */}
        <SearchFilter 
          searchTerm={searchTerm}
          onSearchChange={handleSearchChange}
        />

        {/* Desktop Table View */}
        <CustomersTable 
          customers={filteredCustomers}
          allTickets={allTickets}
          onViewDetails={handleViewDetails}
        />

        {/* Mobile Card View */}
        <CustomerCardList 
          customers={filteredCustomers}
          allTickets={allTickets}
          onViewDetails={handleViewDetails}
        />
      </div>
      
      {/* Customer Detail Modal */}
      {selectedCustomer && (
        <CustomerDetailModal
          customer={selectedCustomer}
          tickets={customerTickets}
          onClose={handleCloseModal}
          onCreateTicket={handleCreateTicket}
          onViewTicket={onViewTicket}
        />
      )}
    </>
  );
};

export default CustomersPage;