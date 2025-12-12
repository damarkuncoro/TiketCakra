import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { TicketTable } from './index';
import { Ticket, Customer } from '../../types';
import { ticketApi } from '../../lib/api';

/**
 * Komponen halaman tiket yang menampilkan daftar semua tiket
 * Menggunakan TicketTable untuk menampilkan data tiket
 */
const TicketsPage: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  /**
   * Mengambil data tiket dari API
   */
  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const data = await ticketApi.getAll();
        setTickets(data);
      } catch (error) {
        console.error('Error fetching tickets:', error);
        setTickets([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTickets();
  }, []);

  /**
   * Handler untuk melihat detail tiket
   */
  const handleViewTicket = (ticket: Ticket) => {
    console.log('View ticket:', ticket.id);
    // Navigasi ke halaman detail tiket
    navigate(`/ticket/${ticket.id}`);
    // TODO: Implementasi navigasi ke halaman detail tiket
  };

  /**
   * Handler untuk melihat detail customer
   */
  const handleViewCustomer = (customer: Customer) => {
    console.log('View customer:', customer);
    navigate(`/customers/${customer.id}`);
    // TODO: Implementasi navigasi ke halaman detail customer
  };

  if (loading) {
    return (
      <div className="container mx-auto px-6 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm">
          <div className="p-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600 dark:text-gray-400">Memuat tiket...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-8">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Daftar Tiket
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Kelola semua tiket keluhan pelanggan
          </p>
        </div>
        <div className="p-6">
          <TicketTable 
            tickets={tickets}
            onViewTicket={handleViewTicket}
            onViewCustomer={handleViewCustomer}
            showTitle={false}
          />
        </div>
      </div>
    </div>
  );
};

export default TicketsPage;