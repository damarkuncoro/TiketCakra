import React from 'react';
import { Customer, Ticket, TicketStatus, Priority } from '../types';
import { Icon } from './Icon';

interface CustomerDetailModalProps {
  customer: Customer;
  tickets: Ticket[];
  onClose: () => void;
  onCreateTicket: (customer: Customer) => void;
}

const DetailItem: React.FC<{ label: string; value?: string | number; icon: string }> = ({ label, value, icon }) => (
    <div>
        <dt className="flex items-center text-sm font-medium text-gray-500 dark:text-gray-400">
            <Icon name={icon} className="h-4 w-4 mr-2" />
            {label}
        </dt>
        <dd className="mt-1 text-sm text-gray-900 dark:text-white">{value || '-'}</dd>
    </div>
);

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


const CustomerDetailModal: React.FC<CustomerDetailModalProps> = ({ customer, tickets, onClose, onCreateTicket }) => {
    
  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50">
      <div className="absolute inset-0 md:left-64 bg-white dark:bg-gray-800 flex flex-col">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">{customer.name}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-mono">{customer.customerNumber}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
            <Icon name="fas fa-times" className="w-6 h-6" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Customer Details */}
            <div className="bg-gray-50 dark:bg-gray-900/50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Data Pelanggan</h3>
                <dl className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
                    <DetailItem label="Tanggal Berlangganan" value={new Date(customer.subscriptionDate).toLocaleDateString('id-ID')} icon="fas fa-calendar-alt" />
                    <DetailItem label="No. Telepon" value={customer.phoneNumber} icon="fas fa-phone-alt" />
                    <DetailItem label="NPWP" value={customer.taxId} icon="fas fa-id-card" />
                    <DetailItem label="Paket Speed" value={customer.speed} icon="fas fa-tachometer-alt" />
                    <DetailItem label="Harga" value={`Rp ${customer.price.toLocaleString('id-ID')}`} icon="fas fa-money-bill-wave" />
                    <DetailItem label="Topologi" value={customer.topology} icon="fas fa-network-wired" />
                    <DetailItem label="Alamat" value={customer.address} icon="fas fa-map-marker-alt" />
                    {customer.notes && <DetailItem label="Keterangan" value={customer.notes} icon="fas fa-info-circle" />}
                </dl>
            </div>

            {/* Ticket History */}
            <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Riwayat Tiket ({tickets.length})</h3>
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                    <div className="max-h-60 overflow-y-auto">
                        {tickets.length > 0 ? (
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50 dark:bg-gray-700 sticky top-0">
                                    <tr>
                                        <th className="px-4 py-2 text-left font-medium text-gray-600 dark:text-gray-300">ID Tiket</th>
                                        <th className="px-4 py-2 text-left font-medium text-gray-600 dark:text-gray-300">Kategori</th>
                                        <th className="px-4 py-2 text-center font-medium text-gray-600 dark:text-gray-300">Prioritas</th>
                                        <th className="px-4 py-2 text-center font-medium text-gray-600 dark:text-gray-300">Status</th>
                                        <th className="px-4 py-2 text-left font-medium text-gray-600 dark:text-gray-300">Tanggal</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {tickets.map(ticket => (
                                        <tr key={ticket.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                            <td className="px-4 py-2 font-mono text-gray-700 dark:text-gray-300">{ticket.id}</td>
                                            <td className="px-4 py-2 text-gray-700 dark:text-gray-300">{ticket.category}</td>
                                            <td className="px-4 py-2 text-center"><PriorityBadge priority={ticket.priority} /></td>
                                            <td className="px-4 py-2 text-center"><StatusBadge status={ticket.status} /></td>
                                            <td className="px-4 py-2 text-gray-500 dark:text-gray-400">{new Date(ticket.createdAt).toLocaleDateString('id-ID')}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                <p>Tidak ada riwayat tiket untuk pelanggan ini.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>

        <div className="p-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
          <button type="button" onClick={onClose} className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500 transition-colors">Tutup</button>
          <button 
            type="button" 
            onClick={() => onCreateTicket(customer)} 
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors flex items-center"
          >
            <Icon name="fas fa-plus-circle" className="mr-2 h-4 w-4" />
            Buat Tiket untuk Pelanggan Ini
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomerDetailModal;