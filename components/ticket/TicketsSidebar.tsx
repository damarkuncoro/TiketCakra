import React from 'react';
import { Ticket, TicketStatus, Priority } from '../../types';
import { Icon } from '../layout/Icon';

interface TicketsSidebarProps {
  tickets: Ticket[];
  filteredTickets: Ticket[];
  searchTerm: string;
  statusFilter: string;
  priorityFilter: string;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: string) => void;
  onPriorityFilterChange: (value: string) => void;
  onCreateTicket: () => void;
  onResetFilters: () => void;
}

/**
 * Sidebar untuk halaman daftar tiket
 * Menampilkan statistik, filter cepat, dan aksi-aksi yang relevan
 */
const TicketsSidebar: React.FC<TicketsSidebarProps> = ({
  tickets,
  filteredTickets,
  searchTerm,
  statusFilter,
  priorityFilter,
  onSearchChange,
  onStatusFilterChange,
  onPriorityFilterChange,
  onCreateTicket,
  onResetFilters
}) => {
  /**
   * Menghitung statistik tiket berdasarkan status
   */
  const getTicketStats = () => {
    const total = tickets.length;
    const open = tickets.filter(t => t.status === TicketStatus.OPEN).length;
    const inProgress = tickets.filter(t => t.status === TicketStatus.IN_PROGRESS).length;
    const closed = tickets.filter(t => t.status === TicketStatus.CLOSED).length;
    
    return { total, open, inProgress, closed };
  };

  /**
   * Menghitung statistik tiket berdasarkan prioritas
   */
  const getPriorityStats = () => {
    const high = tickets.filter(t => t.priority === Priority.HIGH).length;
    const medium = tickets.filter(t => t.priority === Priority.MEDIUM).length;
    const low = tickets.filter(t => t.priority === Priority.LOW).length;
    
    return { high, medium, low };
  };

  /**
   * Mendapatkan tiket terbaru (5 terakhir)
   */
  const getRecentTickets = () => {
    return tickets
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  };

  const stats = getTicketStats();
  const priorityStats = getPriorityStats();
  const recentTickets = getRecentTickets();
  const hasActiveFilters = searchTerm || statusFilter !== 'All' || priorityFilter !== 'All';

  return (
    <div className="w-80 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 flex flex-col">
      {/* Header Sidebar */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3 mb-4">
          <Icon name="fas fa-chart-bar" className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Ringkasan</h2>
        </div>
        
        {/* Tombol Buat Tiket */}
        <button
          onClick={onCreateTicket}
          className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2"
        >
          <Icon name="fas fa-plus" className="w-4 h-4" />
          Buat Tiket Baru
        </button>
      </div>

      {/* Konten Sidebar */}
      <div className="flex-1 overflow-y-auto">
        {/* Statistik Status */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4 flex items-center gap-2">
            <Icon name="fas fa-tasks" className="w-4 h-4" />
            Statistik Status
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
                <span className="text-sm text-gray-700 dark:text-gray-300">Total</span>
              </div>
              <span className="text-sm font-semibold text-gray-900 dark:text-white">{stats.total}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm text-blue-700 dark:text-blue-300">Terbuka</span>
              </div>
              <span className="text-sm font-semibold text-blue-900 dark:text-blue-100">{stats.open}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                <span className="text-sm text-purple-700 dark:text-purple-300">Dalam Proses</span>
              </div>
              <span className="text-sm font-semibold text-purple-900 dark:text-purple-100">{stats.inProgress}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm text-green-700 dark:text-green-300">Selesai</span>
              </div>
              <span className="text-sm font-semibold text-green-900 dark:text-green-100">{stats.closed}</span>
            </div>
          </div>
        </div>

        {/* Statistik Prioritas */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4 flex items-center gap-2">
            <Icon name="fas fa-exclamation-triangle" className="w-4 h-4" />
            Statistik Prioritas
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-sm text-red-700 dark:text-red-300">Tinggi</span>
              </div>
              <span className="text-sm font-semibold text-red-900 dark:text-red-100">{priorityStats.high}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span className="text-sm text-yellow-700 dark:text-yellow-300">Sedang</span>
              </div>
              <span className="text-sm font-semibold text-yellow-900 dark:text-yellow-100">{priorityStats.medium}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm text-green-700 dark:text-green-300">Rendah</span>
              </div>
              <span className="text-sm font-semibold text-green-900 dark:text-green-100">{priorityStats.low}</span>
            </div>
          </div>
        </div>

        {/* Filter Cepat */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4 flex items-center gap-2">
            <Icon name="fas fa-filter" className="w-4 h-4" />
            Filter Cepat
          </h3>
          <div className="space-y-3">
            {/* Filter Status */}
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={e => onStatusFilterChange(e.target.value)}
                className="w-full py-2 px-3 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              >
                <option value="All">Semua Status</option>
                {Object.values(TicketStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            
            {/* Filter Prioritas */}
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                Prioritas
              </label>
              <select
                value={priorityFilter}
                onChange={e => onPriorityFilterChange(e.target.value)}
                className="w-full py-2 px-3 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              >
                <option value="All">Semua Prioritas</option>
                {Object.values(Priority).map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            
            {/* Reset Filter */}
            {hasActiveFilters && (
              <button
                onClick={onResetFilters}
                className="w-full py-2 px-3 text-sm bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2"
              >
                <Icon name="fas fa-times" className="w-3 h-3" />
                Reset Filter
              </button>
            )}
          </div>
        </div>

        {/* Tiket Terbaru */}
        <div className="p-6">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4 flex items-center gap-2">
            <Icon name="fas fa-clock" className="w-4 h-4" />
            Tiket Terbaru
          </h3>
          <div className="space-y-3">
            {recentTickets.length > 0 ? (
              recentTickets.map(ticket => (
                <div key={ticket.id} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-gray-900 dark:text-white">#{ticket.id}</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      ticket.priority === Priority.HIGH ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300' :
                      ticket.priority === Priority.MEDIUM ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' :
                      'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                    }`}>
                      {ticket.priority}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400 truncate">{ticket.customerName}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                    {new Date(ticket.createdAt).toLocaleDateString('id-ID')}
                  </p>
                </div>
              ))
            ) : (
              <div className="text-center py-4">
                <Icon name="fas fa-inbox" className="w-8 h-8 text-gray-400 mb-2" />
                <p className="text-xs text-gray-500 dark:text-gray-400">Belum ada tiket</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer Sidebar */}
      <div className="p-6 border-t border-gray-200 dark:border-gray-700">
        <div className="text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
            Menampilkan {filteredTickets.length} dari {tickets.length} tiket
          </p>
          {hasActiveFilters && (
            <p className="text-xs text-blue-600 dark:text-blue-400">
              Filter aktif diterapkan
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default TicketsSidebar;