
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Icon } from './Icon';
import { useAuth } from '../../contexts/AuthContext';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

interface NavItemProps {
  path: string;
  icon: string;
  label: string;
  currentPath: string;
  onNavigate: (path: string) => void;
  onClose?: () => void;
}

const NavItem: React.FC<NavItemProps> = ({ path, icon, label, currentPath, onNavigate, onClose }) => (
  <a
    href="#"
    onClick={(e) => {
      e.preventDefault();
      onNavigate(path);
      onClose?.();
    }}
    className={`flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
      currentPath === path
        ? 'bg-blue-600 text-white shadow-lg'
        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
    }`}
  >
    <Icon name={icon} className="h-5 w-5 mr-3" />
    <span>{label}</span>
  </a>
);


const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { authState } = useAuth();
  
  const handleNavigate = (path: string) => {
    navigate(path);
  };
  
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}
      
      {/* Sidebar */}
      <div className={`
        fixed lg:static inset-y-0 left-0 z-50 lg:z-auto
        flex-shrink-0 w-64 bg-white dark:bg-gray-800 
        border-r border-gray-200 dark:border-gray-700 
        flex flex-col transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex items-center justify-between h-20 px-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <Icon name="fas fa-wifi" className="h-8 w-8 text-blue-500" />
            <h1 className="ml-3 text-xl lg:text-2xl font-bold text-gray-800 dark:text-white">SupportNet</h1>
          </div>
          {/* Close button for mobile */}
          <button
            onClick={onToggle}
            className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <Icon name="fas fa-times" className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-2">
          <NavItem path="/" icon="fas fa-tachometer-alt" label="Dashboard" currentPath={location.pathname} onNavigate={handleNavigate} onClose={onToggle} />
          <NavItem path="/tickets" icon="fas fa-ticket-alt" label="Tiket" currentPath={location.pathname} onNavigate={handleNavigate} onClose={onToggle} />
          <NavItem path="/customers" icon="fas fa-users" label="Pelanggan" currentPath={location.pathname} onNavigate={handleNavigate} onClose={onToggle} />
          {authState.user?.role === 'ADMIN' && (
            <NavItem path="/users" icon="fas fa-user-cog" label="Manajemen Pengguna" currentPath={location.pathname} onNavigate={handleNavigate} onClose={onToggle} />
          )}
          <NavItem path="/settings" icon="fas fa-cog" label="Pengaturan" currentPath={location.pathname} onNavigate={handleNavigate} onClose={onToggle} />
        </nav>
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
           <div className="flex items-center">
              <img className="h-10 w-10 rounded-full object-cover" src="https://picsum.photos/100" alt="User" />
              <div className="ml-3">
                 <p className="text-sm font-semibold text-gray-800 dark:text-white">{authState.user?.username || 'User'}</p>
                 <p className="text-xs text-gray-500 dark:text-gray-400">{authState.user?.role === 'ADMIN' ? 'Administrator' : 'Operator'}</p>
              </div>
           </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
