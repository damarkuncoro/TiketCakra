import { useState, useMemo } from 'react';
import { Customer } from '../../types';

/**
 * Hook untuk menangani logika pencarian pelanggan
 * Bertanggung jawab untuk state management pencarian dan filtering
 */
export const useCustomerSearch = (customers: Customer[]) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Filter customers berdasarkan search term
  const filteredCustomers = useMemo(() => {
    return customers.filter(customer =>
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.customerNumber.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [customers, searchTerm]);

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
  };

  return {
    searchTerm,
    filteredCustomers,
    handleSearchChange
  };
};