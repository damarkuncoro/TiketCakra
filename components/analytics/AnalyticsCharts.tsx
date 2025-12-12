
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, Sector } from 'recharts';
import { Ticket, Priority, TicketStatus } from '../../types';
import { useTickets } from '../../lib/hooks';

const COLORS_PRIORITY = {
  [Priority.HIGH]: '#EF4444', // red-500
  [Priority.MEDIUM]: '#F59E0B', // amber-500
  [Priority.LOW]: '#10B981', // emerald-500
};

const COLORS_STATUS = {
  [TicketStatus.OPEN]: '#3B82F6', // blue-500
  [TicketStatus.IN_PROGRESS]: '#8B5CF6', // violet-500
  [TicketStatus.CLOSED]: '#6B7280', // gray-500
};

const AnalyticsCharts: React.FC = () => {
  const { tickets, loading } = useTickets();
  
  // Semua hooks harus dipanggil sebelum conditional return
  const priorityData = useMemo(() => {
    if (!tickets) return [];
    const counts = tickets.reduce((acc, ticket) => {
      acc[ticket.priority] = (acc[ticket.priority] || 0) + 1;
      return acc;
    }, {} as Record<Priority, number>);
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [tickets]);

  const statusData = useMemo(() => {
    if (!tickets) return [];
    const counts = tickets.reduce((acc, ticket) => {
      acc[ticket.status] = (acc[ticket.status] || 0) + 1;
      return acc;
    }, {} as Record<TicketStatus, number>);
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [tickets]);

  const ticketsByCategoryData = useMemo(() => {
    if (!tickets) return [];
    const counts = tickets.reduce((acc, ticket) => {
      const category = ticket.category || 'Lainnya';
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [tickets]);
  
  if (loading || !tickets) {
    return (
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md animate-pulse">
          <div className="h-6 bg-gray-300 dark:bg-gray-600 rounded mb-4"></div>
          <div className="h-64 bg-gray-300 dark:bg-gray-600 rounded"></div>
        </div>
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-8">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md animate-pulse">
            <div className="h-6 bg-gray-300 dark:bg-gray-600 rounded mb-4"></div>
            <div className="h-32 bg-gray-300 dark:bg-gray-600 rounded"></div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md animate-pulse">
            <div className="h-6 bg-gray-300 dark:bg-gray-600 rounded mb-4"></div>
            <div className="h-32 bg-gray-300 dark:bg-gray-600 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8 grid grid-cols-1 lg:grid-cols-5 gap-8">
      <div className="lg:col-span-3 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
        <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">Tiket per Kategori</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={ticketsByCategoryData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(128, 128, 128, 0.2)" />
            <XAxis dataKey="name" tick={{ fill: 'rgb(107 114 128)', fontSize: 12 }} />
            <YAxis tick={{ fill: 'rgb(107 114 128)', fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(31, 41, 55, 0.8)',
                borderColor: 'rgba(255, 255, 255, 0.2)',
                borderRadius: '0.5rem',
                color: '#fff'
              }}
            />
            <Legend />
            <Bar dataKey="value" name="Jumlah Tiket" fill="#3B82F6" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-8">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
          <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">Tiket per Prioritas</h3>
          <ResponsiveContainer width="100%" height={120}>
            <PieChart>
              <Pie data={priorityData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={50} labelLine={false}>
                {priorityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS_PRIORITY[entry.name as Priority]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(31, 41, 55, 0.8)',
                  borderColor: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: '0.5rem',
                  color: '#fff'
                }}
              />
               <Legend iconSize={10} layout="vertical" verticalAlign="middle" align="right" />
            </PieChart>
          </ResponsiveContainer>
        </div>
         <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
          <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">Tiket per Status</h3>
          <ResponsiveContainer width="100%" height={120}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={50} labelLine={false}>
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS_STATUS[entry.name as TicketStatus]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(31, 41, 55, 0.8)',
                  borderColor: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: '0.5rem',
                  color: '#fff'
                }}
              />
               <Legend iconSize={10} layout="vertical" verticalAlign="middle" align="right" />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsCharts;
