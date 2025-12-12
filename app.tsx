import React, { useState, useMemo, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { Ticket, Customer, TicketStatus, TicketHistory, TicketResolution, HistoryType, Priority } from './types';
import { Sidebar, Header } from './components/layout';
import { DashboardStats } from './components/dashboard';
import { TicketTable, TicketModal, TicketDetailPage, TicketsPage } from './components/ticket';
import { CreateTicketPage } from './components/pages';
import { CustomersPage, NewCustomers, EditCustomers, CustomerProfile } from './components/customer';
import { AnalyticsCharts } from './components/analytics';
import { SettingsPage, UserManagementPage } from './components/pages';
import { LoginPage } from './components/auth';
import { UserProfile, EditUser } from './components/user';
import { useCustomers, useTickets } from './lib/hooks';
import { AuthProvider, useAuth } from './contexts/AuthContext';

export type TicketSaveData = Omit<Ticket, 'id' | 'createdAt' | 'history' | 'resolution' | 'category'> & { 
  category?: string;
  resolutionText?: string;
  newMessage?: string;
};

/**
 * Komponen utama aplikasi dengan autentikasi
 */
const AppContent: React.FC = () => {
  const { authState, isLoading: authLoading, login } = useAuth();
  const navigate = useNavigate();
  
  // Database hooks
  const {
    customers,
    loading: customersLoading,
    error: customersError,
    createCustomer,
    updateCustomer,
    deleteCustomer
  } = useCustomers();
  
  const {
    tickets,
    loading: ticketsLoading,
    error: ticketsError,
    createTicket,
    updateTicket,
    deleteTicket,
    closeTicket,
    addTicketHistory
  } = useTickets();
  
  // UI state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [prefillData, setPrefillData] = useState<Partial<TicketSaveData> | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [theme, setTheme] = useState(() => {
    const storedTheme = localStorage.getItem('theme');
    if (storedTheme) {
      return storedTheme;
    }
    return 'light';
  });
  
  // Apply theme on initial load and whenever it changes
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(prev => !prev);
  };

  const handleCreateNewTicket = () => {
    navigate('/create-ticket');
  };

  // Show loading screen while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  // Show login page if not authenticated
  if (!authState.isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans">
      <Sidebar 
        isOpen={isSidebarOpen}
        onToggle={toggleSidebar}
      />
      <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
        <Routes>
          {/* Dashboard */}
          <Route path="/" element={
            <>
              <Header 
                title="Dashboard" 
                onCreateNewTicket={handleCreateNewTicket}
                theme={theme}
                onToggleTheme={toggleTheme}
                onToggleSidebar={toggleSidebar}
              />
              <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900">
                <div className="container mx-auto px-6 py-8">
                  <DashboardStats />
                  <div className="mt-8">
                    <AnalyticsCharts />
                  </div>
                </div>
              </main>
            </>
          } />
          
          {/* Tickets */}
          <Route path="/tickets" element={
            <>
              <Header 
                title="Tiket" 
                onCreateNewTicket={handleCreateNewTicket}
                theme={theme}
                onToggleTheme={toggleTheme}
                onToggleSidebar={toggleSidebar}
              />
              <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900">
                <TicketsPage />
              </main>
            </>
          } />
          
          {/* Customers */}
          <Route path="/customers" element={
            <>
              <Header 
                title="Pelanggan" 
                onCreateNewTicket={handleCreateNewTicket}
                theme={theme}
                onToggleTheme={toggleTheme}
                onToggleSidebar={toggleSidebar}
              />
              <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900">
                <CustomersPage />
              </main>
            </>
          } />
          
          <Route path="/customers/new" element={
            <>
              <Header 
                title="Tambah Pelanggan" 
                onCreateNewTicket={handleCreateNewTicket}
                theme={theme}
                onToggleTheme={toggleTheme}
                onToggleSidebar={toggleSidebar}
              />
              <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900">
                <NewCustomers />
              </main>
            </>
          } />
          
          <Route path="/customers/:id/edit" element={
            <>
              <Header 
                title="Edit Pelanggan" 
                onCreateNewTicket={handleCreateNewTicket}
                theme={theme}
                onToggleTheme={toggleTheme}
                onToggleSidebar={toggleSidebar}
              />
              <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900">
                <EditCustomers />
              </main>
            </>
          } />
          
          <Route path="/customers/:id" element={
            <>
              <Header 
                title="Detail Pelanggan" 
                onCreateNewTicket={handleCreateNewTicket}
                theme={theme}
                onToggleTheme={toggleTheme}
                onToggleSidebar={toggleSidebar}
              />
              <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900">
                <CustomerProfile />
              </main>
            </>
          } />
          
          {/* Settings */}
          <Route path="/settings" element={
            <>
              <Header 
                title="Pengaturan" 
                onCreateNewTicket={handleCreateNewTicket}
                theme={theme}
                onToggleTheme={toggleTheme}
                onToggleSidebar={toggleSidebar}
              />
              <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900">
                <SettingsPage />
              </main>
            </>
          } />
          
          {/* Ticket Detail */}
          <Route path="/ticket/:id" element={
            <>
              <Header 
                title="Detail Tiket" 
                onCreateNewTicket={handleCreateNewTicket}
                theme={theme}
                onToggleTheme={toggleTheme}
                onToggleSidebar={toggleSidebar}
              />
              <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900">
                <TicketDetailPage />
              </main>
            </>
          } />
          
          {/* Create Ticket */}
          <Route path="/create-ticket" element={
            <>
              <Header 
                title="Buat Tiket Baru" 
                onCreateNewTicket={handleCreateNewTicket}
                theme={theme}
                onToggleTheme={toggleTheme}
                onToggleSidebar={toggleSidebar}
                hideCreateButton={true}
              />
              <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900">
                <CreateTicketPage />
              </main>
            </>
          } />
          
          {/* User Management */}
          <Route path="/users" element={
            <>
              <Header 
                title="Manajemen Pengguna" 
                onCreateNewTicket={handleCreateNewTicket}
                theme={theme}
                onToggleTheme={toggleTheme}
                onToggleSidebar={toggleSidebar}
              />
              <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900">
                <UserManagementPage />
              </main>
            </>
          } />
          
          <Route path="/users/:id" element={
            <>
              <Header 
                title="Detail User" 
                onCreateNewTicket={handleCreateNewTicket}
                theme={theme}
                onToggleTheme={toggleTheme}
                onToggleSidebar={toggleSidebar}
              />
              <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900">
                <UserProfile />
              </main>
            </>
          } />
          
          <Route path="/users/:id/edit" element={
            <>
              <Header 
                title="Edit User" 
                onCreateNewTicket={handleCreateNewTicket}
                theme={theme}
                onToggleTheme={toggleTheme}
                onToggleSidebar={toggleSidebar}
              />
              <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900">
                <EditUser />
              </main>
            </>
          } />
          
          {/* Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
};

/**
 * Komponen App utama dengan AuthProvider
 */
const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
};

export default App;