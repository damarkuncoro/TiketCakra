import { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { Customer, Ticket } from '../../types';

/**
 * Hook untuk menangani logika modal pelanggan
 * Bertanggung jawab untuk state management modal dan data terkait
 */
export const useCustomerModal = (allTickets: Ticket[]) => {
  const location = useLocation();
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  // Handle navigation state untuk auto-opening customer modal
  useEffect(() => {
    if (location.state?.selectedCustomer) {
      setSelectedCustomer(location.state.selectedCustomer);
      // Clear state untuk mencegah reopening saat refresh
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  // Get customer tickets untuk detail view
  const customerTickets = useMemo(() => {
    if (!selectedCustomer) return [];
    return allTickets
      .filter(ticket => ticket.customerNumber === selectedCustomer.customerNumber)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [selectedCustomer, allTickets]);

  const handleViewDetails = (customer: Customer) => {
    setSelectedCustomer(customer);
  };
  
  const handleCloseModal = () => {
    setSelectedCustomer(null);
  };

  const handleCreateAndClose = (customer: Customer, onCreateTicketForCustomer: (customer: Customer) => void) => {
    onCreateTicketForCustomer(customer);
    handleCloseModal();
  };

  return {
    selectedCustomer,
    customerTickets,
    handleViewDetails,
    handleCloseModal,
    handleCreateAndClose
  };
};