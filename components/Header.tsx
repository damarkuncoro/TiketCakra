import React from 'react';
import { Icon } from './Icon';

interface HeaderProps {
  title: string;
  onCreateNewTicket: () => void;
  theme: string;
  onToggleTheme: () => void;
}

const Header: React.FC<HeaderProps> = ({ title, onCreateNewTicket, theme, onToggleTheme }) => {
  return (
    <header className="flex-shrink-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 h-20 flex items-center justify-between px-6 lg:px-8">
      <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">{title}</h2>
      <div className="flex items-center space-x-4">
        <button
          onClick={onToggleTheme}
          className="w-10 h-10 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors duration-200"
          aria-label="Toggle theme"
        >
          <Icon name={theme === 'light' ? 'fas fa-moon' : 'fas fa-sun'} className="h-5 w-5" />
        </button>
        <button
          onClick={onCreateNewTicket}
          className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
        >
          <Icon name="fas fa-plus-circle" className="h-5 w-5 mr-2" />
          Buat Tiket Baru
        </button>
      </div>
    </header>
  );
};

export default Header;