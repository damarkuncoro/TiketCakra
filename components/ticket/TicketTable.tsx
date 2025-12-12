
import React from 'react';
import { Ticket, TicketStatus, Priority } from '../../types';
import { Customer }  from '../../types';
import { Icon } from '../layout/Icon';

interface TicketTableProps {
  tickets: Ticket[];
  onViewTicket: (ticket: Ticket) => void;
  onViewCustomer?: (customer: Customer) => void;
  showTitle?: boolean;
  title?: string;
}

const PriorityBadge: React.FC<{ priority: Priority }> = ({ priority }) => {
  const colorClasses = {
    [Priority.HIGH]: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
    [Priority.MEDIUM]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    [Priority.LOW]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  };
  return <span className={`px-2 py-1 text-xs font-semibold rounded-full ${colorClasses[priority]}`}>{priority}</span>;
};

const StatusBadge: React.FC<{ status: TicketStatus }> = ({ status }) => {
  const colorClasses = {
    [TicketStatus.OPEN]: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    [TicketStatus.IN_PROGRESS]: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
    [TicketStatus.CLOSED]: 'bg-gray-200 text-gray-800 dark:bg-gray-600 dark:text-gray-200',
  };
  return <span className={`px-2 py-1 text-xs font-semibold rounded-full ${colorClasses[status]}`}>{status}</span>;
};

const TicketTable: React.FC<TicketTableProps> = ({ tickets, onViewTicket, onViewCustomer, showTitle = true, title = "Daftar Tiket" }) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
      {showTitle && (
        <div className="px-4 lg:px-6 py-4 border-b dark:border-gray-700">
            <h3 className="text-lg lg:text-xl font-semibold text-gray-800 dark:text-white">{title}</h3>
        </div>
      )}
      
      {/* Mobile Card Layout */}
      <div className="lg:hidden">
        {tickets.length > 0 ? (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {tickets.map(ticket => (
              <div key={ticket.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <div className="font-medium text-gray-900 dark:text-white text-sm">{ticket.id}</div>
                  <div className="flex space-x-2">
                    <PriorityBadge priority={ticket.priority} />
                    <StatusBadge status={ticket.status} />
                  </div>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  <div className="font-medium">
                    {onViewCustomer ? (
                      <button 
                        onClick={() => onViewCustomer(ticket.customerNumber)}
                        className="text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {ticket.customerName}
                      </button>
                    ) : (
                      ticket.customerName
                    )}
                  </div>
                  <div className="text-xs mt-1">{ticket.category || 'N/A'}</div>
                </div>
                <div className="flex justify-between items-center">
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {new Date(ticket.createdAt).toLocaleDateString('id-ID')}
                  </div>
                  <button 
                    onClick={() => {
                      console.log('TicketTable (Mobile): Lihat Detail clicked for ticket:', ticket.id);
                      onViewTicket(ticket);
                    }} 
                    className="text-blue-600 dark:text-blue-400 hover:underline font-medium text-sm"
                  >
                    Lihat Detail
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-gray-500 dark:text-gray-400">
            <Icon name="fas fa-inbox" className="text-4xl mb-3 text-gray-400" />
            <h4 className="text-lg font-semibold">Tidak Ada Tiket</h4>
            <p className="text-sm">Tidak ada tiket yang cocok dengan kriteria filter Anda.</p>
          </div>
        )}
      </div>
      
      {/* Desktop Table Layout */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-600 dark:text-gray-400">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-300">
            <tr>
              <th scope="col" className="px-6 py-3">ID Tiket</th>
              <th scope="col" className="px-6 py-3">Pelanggan</th>
              <th scope="col" className="px-6 py-3">Kategori</th>
              <th scope="col" className="px-6 py-3">Prioritas</th>
              <th scope="col" className="px-6 py-3">Status</th>
              <th scope="col" className="px-6 py-3">Tanggal</th>
              <th scope="col" className="px-6 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {tickets.length > 0 ? (
              tickets.map(ticket => (
                
                <tr key={ticket.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white whitespace-nowrap">
                    {ticket.ticketNumber}{console.log(ticket)}
                    </td>
                  <td className="px-6 py-4">
                    {onViewCustomer ? (
                      <button 
                        onClick={() => onViewCustomer(ticket.customer)}
                        className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                      >
                        {ticket.customer.name}
                      </button>
                    ) : (
                      ticket.customer.name
                    )}
                  </td>
                  <td className="px-6 py-4">{ticket.category || 'N/A'}</td>
                  <td className="px-6 py-4"><PriorityBadge priority={ticket.priority} /></td>
                  <td className="px-6 py-4"><StatusBadge status={ticket.status} /></td>
                  <td className="px-6 py-4">{new Date(ticket.createdAt).toLocaleDateString('id-ID')}</td>
                  <td className="px-6 py-4">
                    <button onClick={() => {
                      console.log('TicketTable (Desktop): Lihat Detail clicked for ticket:', ticket.id);
                      onViewTicket(ticket);
                    }} className="text-blue-600 dark:text-blue-400 hover:underline font-medium">
                      Lihat Detail
                    </button>
                  </td>
                </tr>
              ))
            ) : (
                <tr>
                    <td colSpan={7} className="text-center py-16 text-gray-500 dark:text-gray-400">
                        <Icon name="fas fa-inbox" className="text-4xl mb-3 text-gray-400" />
                        <h4 className="text-lg font-semibold">Tidak Ada Tiket</h4>
                        <p className="text-sm">Tidak ada tiket yang cocok dengan kriteria filter Anda.</p>
                    </td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TicketTable;
