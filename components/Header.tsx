import React, { useState } from 'react';
import { Icon } from './Icon';
import { useAuth, useRole } from '../contexts/AuthContext';
import UserManagement from './UserManagement';
import ProfileSettings from './ProfileSettings';

interface HeaderProps {
  title: string;
  onCreateNewTicket: () => void;
  theme: string;
  onToggleTheme: () => void;
  onToggleSidebar: () => void;
  hideCreateButton?: boolean;
}

const Header: React.FC<HeaderProps> = ({ title, onCreateNewTicket, theme, onToggleTheme, onToggleSidebar, hideCreateButton = false }) => {
  const { authState, logout } = useAuth();
  const { isAdmin } = useRole();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showUserManagement, setShowUserManagement] = useState(false);
  const [showProfileSettings, setShowProfileSettings] = useState(false);

  /**
   * Handle logout dengan konfirmasi
   */
  const handleLogout = () => {
    if (window.confirm('Apakah Anda yakin ingin keluar?')) {
      logout();
    }
    setShowUserMenu(false);
  };

  /**
   * Format role untuk ditampilkan
   */
  const formatRole = (role: string) => {
    return role === 'ADMIN' ? 'Administrator' : 'Operator';
  };

  /**
   * Get role color
   */
  const getRoleColor = (role: string) => {
    return role === 'ADMIN' 
      ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
      : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
  };

  return (
    <>
      <header className="flex-shrink-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 h-16 lg:h-20 flex items-center justify-between px-4 lg:px-8">
        <div className="flex items-center">
          {/* Hamburger menu for mobile */}
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-2 mr-3 rounded-md text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
            aria-label="Toggle sidebar"
          >
            <Icon name="fas fa-bars" className="h-5 w-5" />
          </button>
          <h2 className="text-lg lg:text-2xl font-semibold text-gray-800 dark:text-white truncate">{title}</h2>
        </div>
        <div className="flex items-center space-x-2 lg:space-x-4">
          <button
            onClick={onToggleTheme}
            className="w-8 h-8 lg:w-10 lg:h-10 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors duration-200"
            aria-label="Toggle theme"
          >
            <Icon name={theme === 'light' ? 'fas fa-moon' : 'fas fa-sun'} className="h-4 w-4 lg:h-5 lg:w-5" />
          </button>
          {!hideCreateButton && (
            <button
              onClick={onCreateNewTicket}
              className="flex items-center justify-center px-2 lg:px-4 py-2 bg-blue-600 text-white rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 text-sm lg:text-base"
            >
              <Icon name="fas fa-plus-circle" className="h-4 w-4 lg:h-5 lg:w-5 lg:mr-2" />
              <span className="hidden lg:inline ml-2">Buat Tiket Baru</span>
              <span className="lg:hidden ml-1">Buat</span>
            </button>
          )}
          
          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-2 p-1 lg:p-2 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500 transition-colors duration-200"
            >
              {/* Avatar */}
              <div className="h-6 w-6 lg:h-8 lg:w-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-xs lg:text-sm font-medium text-white">
                  {authState.user?.username.charAt(0).toUpperCase()}
                </span>
              </div>
              
              {/* User Info - Hidden on mobile */}
              <div className="hidden lg:block text-left">
                <div className="text-sm font-medium text-gray-900 dark:text-white">
                  {authState.user?.username}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {authState.user ? formatRole(authState.user.role) : ''}
                </div>
              </div>
              
              {/* Dropdown Icon */}
              <Icon 
                name={showUserMenu ? 'fas fa-chevron-up' : 'fas fa-chevron-down'} 
                className="h-3 w-3 lg:h-4 lg:w-4 text-gray-400" 
              />
            </button>

            {/* Dropdown Menu */}
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
                <div className="py-1">
                  {/* User Info Section */}
                  <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-600">
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                        <span className="text-lg font-medium text-white">
                          {authState.user?.username.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {authState.user?.username}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                          {authState.user?.email}
                        </div>
                        <div className="mt-1">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                            authState.user ? getRoleColor(authState.user.role) : ''
                          }`}>
                            <Icon 
                              name={isAdmin ? 'fas fa-shield-alt' : 'fas fa-user'} 
                              className="h-3 w-3 mr-1" 
                            />
                            {authState.user ? formatRole(authState.user.role) : ''}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div className="py-1">
                    {/* Admin Only - User Management */}
                    {isAdmin && (
                      <button
                        onClick={() => {
                          setShowUserMenu(false);
                          setShowUserManagement(true);
                        }}
                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                      >
                        <Icon name="fas fa-users" className="h-4 w-4 mr-3" />
                        Manajemen Pengguna
                      </button>
                    )}
                    
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        setShowProfileSettings(true);
                      }}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                    >
                      <Icon name="fas fa-cog" className="h-4 w-4 mr-3" />
                      Pengaturan Profil
                    </button>
                  </div>

                  {/* Logout */}
                  <div className="py-1 border-t border-gray-200 dark:border-gray-600">
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full px-4 py-2 text-sm text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors duration-200"
                    >
                      <Icon name="fas fa-sign-out-alt" className="h-4 w-4 mr-3" />
                      Keluar
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Click outside to close menu */}
      {showUserMenu && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setShowUserMenu(false)}
        />
      )}
      
      {/* User Management Modal */}
      {showUserManagement && (
        <UserManagement onClose={() => setShowUserManagement(false)} />
      )}
      
      {/* Profile Settings Modal */}
      {showProfileSettings && (
        <ProfileSettings onClose={() => setShowProfileSettings(false)} />
      )}
    </>
  );
};

export default Header;