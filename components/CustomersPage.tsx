import React, { useState, useMemo } from 'react';
import { Customer, Ticket } from '../types';
import { Icon } from './Icon';
import CustomerDetailModal from './CustomerDetailModal';

interface CustomersPageProps {
  customers: Customer[];
  allTickets: Ticket[];
  onCreateTicketForCustomer: (customer: Customer) => void;
}

const CustomersPage: React.FC<CustomersPageProps> = ({ customers, allTickets, onCreateTicketForCustomer }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const filteredCustomers = useMemo(() => {
    return customers.filter(customer =>
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.customerNumber.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [customers, searchTerm]);

  const handleViewDetails = (customer: Customer) => {
    setSelectedCustomer(customer);
  };
  
  const handleCloseModal = () => {
    setSelectedCustomer(null);
  }

  const handleCreateAndClose = (customer: Customer) => {
    onCreateTicketForCustomer(customer);
    handleCloseModal();
  };

  const customerTickets = useMemo(() => {
    if (!selectedCustomer) return [];
    return allTickets
      .filter(ticket => ticket.customerNumber === selectedCustomer.customerNumber)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [selectedCustomer, allTickets]);

  return (
    <>
      <div className="space-y-6">
        {/* Search and filter controls */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md">
          <div className="max-w-md">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Cari Pelanggan
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <Icon name="fas fa-search" className="text-gray-400" />
              </span>
              <input
                type="text"
                id="search"
                placeholder="Cari berdasarkan nama atau nomor pelanggan..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
            </div>
          </div>
        </div>

        {/* Customers Table */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-600 dark:text-gray-400">
              <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-300">
                <tr>
                  <th scope="col" className="px-6 py-3">Nomor Pelanggan</th>
                  <th scope="col" className="px-6 py-3">Nama</th>
                  <th scope="col" className="px-6 py-3">Speed</th>
                  <th scope="col" className="px-6 py-3 text-center">Total Tiket</th>
                  <th scope="col" className="px-6 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.length > 0 ? (
                  filteredCustomers.map(customer => (
                    <tr key={customer.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">
                      <td className="px-6 py-4 font-mono text-gray-500 dark:text-gray-400">{customer.customerNumber}</td>
                      <td className="px-6 py-4 font-medium text-gray-900 dark:text-white whitespace-nowrap">
                          {customer.name}
                      </td>
                      <td className="px-6 py-4">{customer.speed}</td>
                      <td className="px-6 py-4 text-center font-medium text-gray-800 dark:text-gray-200">{customer.totalTickets}</td>
                      <td className="px-6 py-4">
                        <button onClick={() => handleViewDetails(customer)} className="text-blue-600 dark:text-blue-400 hover:underline font-medium">
                          Lihat Detail
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="text-center py-16 text-gray-500 dark:text-gray-400">
                      <Icon name="fas fa-users-slash" className="text-4xl mb-3 text-gray-400" />
                      <h4 className="text-lg font-semibold">Tidak Ada Pelanggan</h4>
                      <p className="text-sm">Tidak ditemukan pelanggan yang cocok dengan pencarian Anda.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      
      {selectedCustomer && (
        <CustomerDetailModal
          customer={selectedCustomer}
          tickets={customerTickets}
          onClose={handleCloseModal}
          onCreateTicket={handleCreateAndClose}
        />
      )}
    </>
  );
};

export default CustomersPage;