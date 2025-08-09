
import React, { useState, useMemo } from 'react';
import { Ticket, TicketStatus, Priority } from '../types';
import TicketTable from './TicketTable';
import { Icon } from './Icon';

interface TicketsPageProps {
  tickets: Ticket[];
  onViewTicket: (ticket: Ticket) => void;
  onViewCustomer?: (customerNumber: string) => void;
}

const TicketsPage: React.FC<TicketsPageProps> = ({ tickets, onViewTicket, onViewCustomer }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  const filteredTickets = useMemo(() => {
    return tickets.filter(ticket => {
      const searchMatch =
        ticket.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (ticket.category || '').toLowerCase().includes(searchTerm.toLowerCase());
      
      const statusMatch = statusFilter === 'All' || ticket.status === statusFilter;
      const priorityMatch = priorityFilter === 'All' || ticket.priority === priorityFilter;
      
      return searchMatch && statusMatch && priorityMatch;
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()); // Sort by most recent
  }, [tickets, searchTerm, statusFilter, priorityFilter]);

  return (
    <div className="space-y-6">
      {/* Filter Controls */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div className="lg:col-span-2">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Cari Tiket
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <Icon name="fas fa-search" className="text-gray-400" />
              </span>
              <input
                type="text"
                id="search"
                placeholder="Cari ID, nama, atau kategori..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
            </div>
          </div>
          <div>
            <label htmlFor="statusFilter" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Status
            </label>
            <select
              id="statusFilter"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="w-full py-2 px-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            >
              <option value="All">Semua Status</option>
              {Object.values(TicketStatus).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="priorityFilter" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Prioritas
            </label>
            <select
              id="priorityFilter"
              value={priorityFilter}
              onChange={e => setPriorityFilter(e.target.value)}
              className="w-full py-2 px-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            >
              <option value="All">Semua Prioritas</option>
              {Object.values(Priority).map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Tickets Table */}
      <TicketTable 
        tickets={filteredTickets} 
        onViewTicket={onViewTicket} 
        onViewCustomer={onViewCustomer}
        showTitle={false} 
      />
    </div>
  );
};

export default TicketsPage;
