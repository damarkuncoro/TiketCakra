import React from 'react';
import { Customer, Ticket, TicketStatus, Priority } from '../../types';
import { Icon } from '../layout/Icon';

interface CustomerDetailModalProps {
  customer: Customer;
  tickets: Ticket[];
  onClose: () => void;
  onCreateTicket: (customer: Customer) => void;
  onViewTicket?: (ticket: Ticket) => void;
  isPage?: boolean;
}

const DetailItem: React.FC<{ label: string; value?: string | number; icon: string }> = ({ label, value, icon }) => (
    <div className="flex items-start space-x-2 md:space-x-3">
        <div className="flex-shrink-0 mt-1">
            <Icon name={icon} className="w-3 h-3 md:w-4 md:h-4 text-gray-400" />
        </div>
        <div className="min-w-0 flex-1">
            <dt className="text-xs md:text-sm font-medium text-gray-500 dark:text-gray-400">{label}</dt>
            <dd className="mt-1 text-sm md:text-sm text-gray-900 dark:text-gray-100 break-words">{value || '-'}</dd>
        </div>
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


const CustomerDetailModal: React.FC<CustomerDetailModalProps> = ({ customer, tickets, onClose, onCreateTicket, onViewTicket, isPage = false }) => {
    
  if (isPage) {
    return (
      <div className="bg-white dark:bg-gray-800 flex flex-col min-h-screen">
        <div className="flex justify-between items-center p-3 md:p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex-1 min-w-0">
            <h2 className="text-lg md:text-2xl font-bold text-gray-800 dark:text-white truncate">{customer.name}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-mono">{customer.customerNumber}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 ml-3">
            <Icon name="fas fa-arrow-left" className="w-5 h-5 md:w-6 md:h-6" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-3 md:p-6 space-y-4 md:space-y-6">
            {/* Customer Details */}
            <div className="bg-gray-50 dark:bg-gray-900/50 p-3 md:p-6 rounded-lg">
                <h3 className="text-base md:text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3 md:mb-4">Data Pelanggan</h3>
                <dl className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-4 md:gap-x-6 gap-y-3 md:gap-y-4">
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
                <h3 className="text-base md:text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3 md:mb-4">Riwayat Tiket ({tickets.length})</h3>
                
                {/* Desktop Table */}
                <div className="hidden md:block border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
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
                                            <td className="px-4 py-2 font-mono text-gray-700 dark:text-gray-300">
                                                {onViewTicket ? (
                                                <button 
                                                    onClick={() => {
                                                        console.log('🔘 CustomerDetailModal (Mobile): Tombol "View Ticket" diklik untuk ticket:', ticket.id, 'dari customer:', customer.name);
                                                        onViewTicket(ticket);
                                                    }}
                                                    className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                                                >
                                                    {ticket.id}
                                                </button>
                                            ) : (
                                                ticket.id
                                            )}
                                            </td>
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

                {/* Mobile Cards */}
                <div className="md:hidden space-y-3 max-h-60 overflow-y-auto">
                    {tickets.length > 0 ? (
                        tickets.map(ticket => (
                            <div key={ticket.id} className="bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg p-3">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex-1">
                                        <p className="font-mono text-sm text-gray-700 dark:text-gray-300">
                                            {onViewTicket ? (
                                                <button 
                                                    onClick={() => {
                                                        console.log('🔘 CustomerDetailModal: Tombol "View Ticket" diklik untuk ticket:', ticket.id, 'dari customer:', customer.name);
                                                        onViewTicket(ticket);
                                                    }}
                                                    className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                                                >
                                                    {ticket.id}
                                                </button>
                                            ) : (
                                                ticket.id
                                            )}
                                        </p>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{ticket.category}</p>
                                    </div>
                                    <div className="text-right space-y-1">
                                        <div><PriorityBadge priority={ticket.priority} /></div>
                                        <div><StatusBadge status={ticket.status} /></div>
                                    </div>
                                </div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(ticket.createdAt).toLocaleDateString('id-ID')}</p>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-8 text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg">
                            <p className="text-sm">Tidak ada riwayat tiket untuk pelanggan ini.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>

        <div className="p-3 md:p-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row justify-end gap-3 sm:gap-3">
          <button type="button" onClick={() => {
            console.log('🔘 CustomerDetailModal: Tombol "Kembali" diklik untuk customer:', customer.name, '(ID:', customer.id, ')');
            onClose();
          }} className="px-4 md:px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500 transition-colors order-2 sm:order-1">Kembali</button>
          <button 
            type="button" 
            onClick={() => {
              console.log('🔘 CustomerDetailModal: Tombol "Buat Tiket" diklik untuk customer:', customer.name, '(ID:', customer.id, ')');
              onCreateTicket(customer);
            }} 
            className="px-4 md:px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors flex items-center justify-center order-1 sm:order-2"
          >
            <Icon name="fas fa-plus-circle" className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Buat Tiket untuk Pelanggan Ini</span>
            <span className="sm:hidden">Buat Tiket</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50">
      <div className="absolute inset-0 md:left-64 bg-white dark:bg-gray-800 flex flex-col">
        <div className="flex justify-between items-center p-3 md:p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex-1 min-w-0">
            <h2 className="text-lg md:text-2xl font-bold text-gray-800 dark:text-white truncate">{customer.name}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-mono">{customer.customerNumber}</p>
          </div>
          <button onClick={() => {
            console.log('🔘 CustomerDetailModal: Tombol "Close" diklik untuk customer:', customer.name, '(ID:', customer.id, ')');
            onClose();
          }} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 ml-3">
            <Icon name="fas fa-times" className="w-5 h-5 md:w-6 md:h-6" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-3 md:p-6 space-y-4 md:space-y-6">
            {/* Customer Details */}
            <div className="bg-gray-50 dark:bg-gray-900/50 p-3 md:p-6 rounded-lg">
                <h3 className="text-base md:text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3 md:mb-4">Data Pelanggan</h3>
                <dl className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-4 md:gap-x-6 gap-y-3 md:gap-y-4">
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
                <h3 className="text-base md:text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3 md:mb-4">Riwayat Tiket ({tickets.length})</h3>
                
                {/* Desktop Table */}
                <div className="hidden md:block border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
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
                                            <td className="px-4 py-2 font-mono text-gray-700 dark:text-gray-300">
                                                {onViewTicket ? (
                                                    <button 
                                                        onClick={() => onViewTicket(ticket)}
                                                        className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                                                    >
                                                        {ticket.id}
                                                    </button>
                                                ) : (
                                                    ticket.id
                                                )}
                                            </td>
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

                {/* Mobile Cards */}
                <div className="md:hidden space-y-3 max-h-60 overflow-y-auto">
                    {tickets.length > 0 ? (
                        tickets.map(ticket => (
                            <div key={ticket.id} className="bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg p-3">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex-1">
                                        <p className="font-mono text-sm text-gray-700 dark:text-gray-300">
                                            {onViewTicket ? (
                                                <button 
                                                    onClick={() => {
                                                        console.log('🔘 CustomerDetailModal (Desktop): Tombol "View Ticket" diklik untuk ticket:', ticket.id, 'dari customer:', customer.name);
                                                        onViewTicket(ticket);
                                                    }}
                                                    className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                                                >
                                                    {ticket.id}
                                                </button>
                                            ) : (
                                                ticket.id
                                            )}
                                        </p>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{ticket.category}</p>
                                    </div>
                                    <div className="text-right space-y-1">
                                        <div><PriorityBadge priority={ticket.priority} /></div>
                                        <div><StatusBadge status={ticket.status} /></div>
                                    </div>
                                </div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(ticket.createdAt).toLocaleDateString('id-ID')}</p>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-8 text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg">
                            <p className="text-sm">Tidak ada riwayat tiket untuk pelanggan ini.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>

        <div className="p-3 md:p-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row justify-end gap-3 sm:gap-3">
          <button type="button" onClick={() => {
            console.log('🔘 CustomerDetailModal: Tombol "Tutup" diklik untuk customer:', customer.name, '(ID:', customer.id, ')');
            onClose();
          }} className="px-4 md:px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500 transition-colors order-2 sm:order-1">Tutup</button>
          <button 
            type="button" 
            onClick={() => {
              console.log('🔘 CustomerDetailModal: Tombol "Buat Tiket untuk Pelanggan Ini" diklik untuk customer:', customer.name, '(ID:', customer.id, ')');
              onCreateTicket(customer);
            }} 
            className="px-4 md:px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors flex items-center justify-center order-1 sm:order-2"
          >
            <Icon name="fas fa-plus-circle" className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Buat Tiket untuk Pelanggan Ini</span>
            <span className="sm:hidden">Buat Tiket</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomerDetailModal;