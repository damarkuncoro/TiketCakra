
import React from 'react';
import { Icon } from './Icon';

interface DashboardStatsProps {
  stats: {
    total: number;
    open: number;
    closed: number;
  };
}

const StatCard: React.FC<{ title: string; value: number; iconName: string; color: string }> = ({ title, value, iconName, color }) => (
  <div className="bg-white dark:bg-gray-800 p-4 lg:p-6 rounded-xl shadow-md flex items-center justify-between transition-transform transform hover:scale-105">
    <div>
      <p className="text-xs lg:text-sm font-medium text-gray-500 dark:text-gray-400 uppercase">{title}</p>
      <p className="text-2xl lg:text-3xl font-bold text-gray-800 dark:text-white">{value}</p>
    </div>
    <div className={`w-12 h-12 lg:w-16 lg:h-16 rounded-full flex items-center justify-center ${color}`}>
      <Icon name={iconName} className="h-6 w-6 lg:h-8 lg:w-8 text-white" />
    </div>
  </div>
);

const DashboardStats: React.FC<DashboardStatsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
      <StatCard title="Total Tiket" value={stats.total} iconName="fas fa-ticket-alt" color="bg-blue-500" />
      <StatCard title="Tiket Terbuka" value={stats.open} iconName="fas fa-folder-open" color="bg-yellow-500" />
      <StatCard title="Tiket Selesai" value={stats.closed} iconName="fas fa-check-circle" color="bg-green-500" />
    </div>
  );
};

export default DashboardStats;
