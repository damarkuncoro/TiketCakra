
import React from 'react';
import { Icon } from './Icon';

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

interface NavItemProps {
  page: string;
  icon: string;
  label: string;
  currentPage: string;
  onNavigate: (page: string) => void;
}

const NavItem: React.FC<NavItemProps> = ({ page, icon, label, currentPage, onNavigate }) => (
  <a
    href="#"
    onClick={(e) => {
      e.preventDefault();
      onNavigate(page);
    }}
    className={`flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
      currentPage === page
        ? 'bg-blue-600 text-white shadow-lg'
        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
    }`}
  >
    <Icon name={icon} className="h-5 w-5 mr-3" />
    <span>{label}</span>
  </a>
);


const Sidebar: React.FC<SidebarProps> = ({ currentPage, onNavigate }) => {
  return (
    <div className="flex-shrink-0 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
      <div className="flex items-center justify-center h-20 border-b border-gray-200 dark:border-gray-700">
        <Icon name="fas fa-wifi" className="h-8 w-8 text-blue-500" />
        <h1 className="ml-3 text-2xl font-bold text-gray-800 dark:text-white">SupportNet</h1>
      </div>
      <nav className="flex-1 px-4 py-6 space-y-2">
        <NavItem page="dashboard" icon="fas fa-tachometer-alt" label="Dashboard" currentPage={currentPage} onNavigate={onNavigate} />
        <NavItem page="tickets" icon="fas fa-ticket-alt" label="Tiket" currentPage={currentPage} onNavigate={onNavigate} />
        <NavItem page="customers" icon="fas fa-users" label="Pelanggan" currentPage={currentPage} onNavigate={onNavigate} />
        <NavItem page="settings" icon="fas fa-cog" label="Pengaturan" currentPage={currentPage} onNavigate={onNavigate} />
      </nav>
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
         <div className="flex items-center">
            <img className="h-10 w-10 rounded-full object-cover" src="https://picsum.photos/100" alt="User" />
            <div className="ml-3">
               <p className="text-sm font-semibold text-gray-800 dark:text-white">Admin</p>
               <p className="text-xs text-gray-500 dark:text-gray-400">Online</p>
            </div>
         </div>
      </div>
    </div>
  );
};

export default Sidebar;
