import React, { useState, useMemo, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { Ticket, Customer, TicketStatus, TicketHistory, TicketResolution, HistoryType, Priority } from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardStats from './components/DashboardStats';
import TicketTable from './components/TicketTable';
import TicketModal from './components/TicketModal';
import TicketDetailPage from './components/ticket/TicketDetailPage';
import { CreateTicketPage } from './components/CreateTicketPage';
import AnalyticsCharts from './components/AnalyticsCharts';
import TicketsPage from './components/TicketsPage';
import CustomersPage from './components/CustomersPage';
import SettingsPage from './components/SettingsPage';
import LoginPage from './components/LoginPage';
import UserManagementPage from './components/UserManagementPage';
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
    // Default to light theme (white background) as requested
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

  const stats = useMemo(() => {
    if (ticketsLoading || !tickets) {
      return { total: 0, open: 0, closed: 0 };
    }
    const open = tickets.filter(t => t.status === 'OPEN' || t.status === 'IN_PROGRESS').length;
    const closed = tickets.filter(t => t.status === 'CLOSED').length;
    const total = tickets.length;
    return { total, open, closed };
  }, [tickets, ticketsLoading]);

  const enrichedCustomers = useMemo((): Customer[] => {
    if (customersLoading || ticketsLoading || !customers || !tickets) {
      return [];
    }
    return customers.map(customer => {
        const customerTickets = tickets.filter(t => t.customerNumber === customer.customerNumber);
        const openTickets = customerTickets.filter(
            t => t.status === 'OPEN' || t.status === 'IN_PROGRESS'
        ).length;
        return {
            ...customer,
            totalTickets: customerTickets.length,
            openTickets: openTickets,
        };
    }).sort((a,b) => a.name.localeCompare(b.name));
  }, [customers, tickets, customersLoading, ticketsLoading]);

  const handleCreateNewTicket = () => {
    navigate('/create-ticket');
  };

  const handleCreateTicketForCustomer = (customer: Customer) => {
    const dataToPrefill = {
      customerName: customer.name,
      customerNumber: customer.customerNumber,
    };
    navigate('/create-ticket', { state: { prefillData: dataToPrefill } });
  };

  const handleViewTicket = (ticket: Ticket) => {
    navigate(`/ticket/${ticket.id}`);
  };

  const handleViewCustomer = (customerNumber: string) => {
    // Find customer by customerNumber and navigate to customers page with modal open
    const customer = enrichedCustomers.find(c => c.customerNumber === customerNumber);
    if (customer) {
      navigate('/customers', { state: { selectedCustomer: customer } });
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedTicket(null);
    setIsCreating(false);
    setPrefillData(null);
  };

  // Helper functions to map between UI enums and database values
  const mapPriorityToDb = (priority: Priority): 'LOW' | 'MEDIUM' | 'HIGH' => {
    switch (priority) {
      case Priority.LOW: return 'LOW';
      case Priority.MEDIUM: return 'MEDIUM';
      case Priority.HIGH: return 'HIGH';
      default: return 'MEDIUM';
    }
  };
  
  const mapStatusToDb = (status: TicketStatus): 'OPEN' | 'IN_PROGRESS' | 'CLOSED' => {
    switch (status) {
      case TicketStatus.OPEN: return 'OPEN';
      case TicketStatus.IN_PROGRESS: return 'IN_PROGRESS';
      case TicketStatus.CLOSED: return 'CLOSED';
      default: return 'OPEN';
    }
  };

  const handleSaveTicket = async (ticketData: TicketSaveData) => {
    const officerName = authState.user?.username || 'Unknown'; // Use authenticated user
    
    try {
      if (isCreating) {
        // Create new ticket
        await createTicket({
          ticketNumber: `TKT-${String((tickets?.length || 0) + 1).padStart(3, '0')}`,
          customerNumber: ticketData.customerNumber,
          issueDescription: ticketData.issueDescription,
          priority: mapPriorityToDb(ticketData.priority),
          status: mapStatusToDb(ticketData.status),
          category: ticketData.category
        });
      } else if (selectedTicket) {
        // Update existing ticket
        const updateData: any = {
          issueDescription: ticketData.issueDescription,
          priority: mapPriorityToDb(ticketData.priority),
          status: mapStatusToDb(ticketData.status),
          category: ticketData.category
        };
        
        await updateTicket(selectedTicket.id, updateData);
        
        // Add history entries for changes
        if (selectedTicket.priority !== ticketData.priority) {
          await addTicketHistory(selectedTicket.id, {
            changedBy: officerName,
            type: 'LOG',
            content: `Prioritas diubah dari '${selectedTicket.priority}' menjadi '${ticketData.priority}'.`
          });
        }
        
        if (selectedTicket.status !== ticketData.status) {
          await addTicketHistory(selectedTicket.id, {
            changedBy: officerName,
            type: 'LOG',
            content: `Status diubah dari '${selectedTicket.status}' menjadi '${ticketData.status}'.`
          });
        }
        
        if (ticketData.newMessage && ticketData.newMessage.trim() !== '') {
          await addTicketHistory(selectedTicket.id, {
            changedBy: officerName,
            type: 'MESSAGE',
            content: ticketData.newMessage.trim()
          });
        }
        
        // Close ticket if status changed to CLOSED
        if (ticketData.status === TicketStatus.CLOSED && selectedTicket.status !== TicketStatus.CLOSED) {
          await closeTicket(selectedTicket.id, {
            solution: ticketData.resolutionText || 'Solusi tidak disediakan.',
            closedBy: officerName
          });
        }
      }
      
      handleCloseModal();
    } catch (error) {
      console.error('Error saving ticket:', error);
      alert('Gagal menyimpan tiket: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  };

  /**
   * Fungsi khusus untuk menyimpan tiket dari halaman detail
   */
  const handleSaveTicketDetail = async (ticketData: TicketSaveData & { ticketId?: string }) => {
    console.log('handleSaveTicketDetail called with:', ticketData);
    const officerName = authState.user?.username || 'Unknown';
    
    try {
      // Untuk halaman detail, kita hanya menambahkan pesan baru ke history
      if (ticketData.newMessage && ticketData.newMessage.trim() !== '' && ticketData.ticketId) {
        console.log('Adding message to history:', {
          ticketId: ticketData.ticketId,
          changedBy: officerName,
          type: 'MESSAGE',
          content: ticketData.newMessage.trim()
        });
        
        await addTicketHistory(ticketData.ticketId, {
          changedBy: officerName,
          type: 'MESSAGE',
          content: ticketData.newMessage.trim()
        });
        
        console.log('Message added successfully');
      } else {
        console.log('No message to add or missing ticketId');
      }
    } catch (error) {
      console.error('Error saving ticket detail:', error);
      throw error; // Re-throw untuk ditangani di TicketDetailPage
    }
  };
  
  // Loading and error components
  const LoadingComponent = () => (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600 dark:text-gray-400">Memuat data...</p>
      </div>
    </div>
  );
  
  const ErrorComponent = () => (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <div className="text-red-500 mb-4">
          <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 19.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <p className="text-red-600 dark:text-red-400 mb-2">Terjadi kesalahan saat memuat data</p>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {ticketsError || customersError}
        </p>
      </div>
    </div>
  );

  // Show loading screen while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Memuat aplikasi...</p>
        </div>
      </div>
    );
  }

  // Show login page if not authenticated
  if (!authState.isAuthenticated) {
    return (
      <LoginPage 
        onLogin={login}
        isLoading={authLoading}
      />
    );
  }

  // Show main application if authenticated
  return (
    <Routes>
      <Route path="/" element={
        <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans">
          <Sidebar 
            isOpen={isSidebarOpen}
            onToggle={toggleSidebar}
          />
          <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
            <Header 
              title="Dashboard Keluhan" 
              onCreateNewTicket={handleCreateNewTicket}
              theme={theme}
              onToggleTheme={toggleTheme}
              onToggleSidebar={toggleSidebar}
            />
            <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900 p-4 lg:p-8">
              {(ticketsLoading || customersLoading) ? (
                <LoadingComponent />
              ) : (ticketsError || customersError) ? (
                <ErrorComponent />
              ) : (
                <>
                  <DashboardStats stats={stats} />
                  <AnalyticsCharts tickets={tickets || []} />
                  <div className="mt-8">
                    <TicketTable 
                      tickets={(tickets || []).slice(0, 5)} 
                      onViewTicket={handleViewTicket} 
                      onViewCustomer={handleViewCustomer}
                      showTitle={true} 
                      title="Daftar Tiket Terbaru" 
                    />
                  </div>
                </>
              )}
            </main>
          </div>
          {isModalOpen && (
            <TicketModal
              isOpen={isModalOpen}
              onClose={handleCloseModal}
              onSave={handleSaveTicket}
              ticket={selectedTicket}
              isCreating={isCreating}
              prefillData={prefillData}
            />
          )}
        </div>
      } />
      <Route path="/tickets" element={
        <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans">
          <Sidebar 
            isOpen={isSidebarOpen}
            onToggle={toggleSidebar}
          />
          <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
            <Header 
              title="Manajemen Tiket" 
              onCreateNewTicket={handleCreateNewTicket}
              theme={theme}
              onToggleTheme={toggleTheme}
              onToggleSidebar={toggleSidebar}
            />
            <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900 p-4 lg:p-8">
               {(ticketsLoading || customersLoading) ? (
                 <LoadingComponent />
               ) : (ticketsError || customersError) ? (
                 <ErrorComponent />
               ) : (
                 <TicketsPage 
                   tickets={tickets || []} 
                   onViewTicket={handleViewTicket} 
                   onViewCustomer={handleViewCustomer}
                 />
               )}
             </main>
          </div>
        </div>
      } />
      <Route path="/customers" element={
        <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans">
          <Sidebar 
            isOpen={isSidebarOpen}
            onToggle={toggleSidebar}
          />
          <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
            <Header 
              title="Manajemen Pelanggan" 
              onCreateNewTicket={handleCreateNewTicket}
              theme={theme}
              onToggleTheme={toggleTheme}
              onToggleSidebar={toggleSidebar}
            />
            <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900 p-4 lg:p-8">
               {(ticketsLoading || customersLoading) ? (
                 <LoadingComponent />
               ) : (ticketsError || customersError) ? (
                 <ErrorComponent />
               ) : (
                 <CustomersPage 
                   customers={enrichedCustomers} 
                   allTickets={tickets || []} 
                   onCreateTicketForCustomer={handleCreateTicketForCustomer}
                   onViewTicket={handleViewTicket}
                 />
               )}
             </main>
          </div>
        </div>
      } />
      <Route path="/settings" element={
        <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans">
          <Sidebar 
            isOpen={isSidebarOpen}
            onToggle={toggleSidebar}
          />
          <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
            <Header 
              title="Pengaturan" 
              onCreateNewTicket={handleCreateNewTicket}
              theme={theme}
              onToggleTheme={toggleTheme}
              onToggleSidebar={toggleSidebar}
            />
            <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900 p-4 lg:p-8">
               <SettingsPage theme={theme} onToggleTheme={toggleTheme} />
             </main>
          </div>
        </div>
      } />
      <Route path="/ticket/:id" element={
        <TicketDetailPage
          onSave={handleSaveTicketDetail}
          theme={theme}
          onToggleTheme={toggleTheme}
          onViewCustomer={handleViewCustomer}
        />
      } />
      <Route path="/create-ticket" element={
        <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans">
          <Sidebar 
            isOpen={isSidebarOpen}
            onToggle={toggleSidebar}
          />
          <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
            <Header 
              title="Buat Tiket Baru" 
              hideCreateButton={true}
              theme={theme}
              onToggleTheme={toggleTheme}
              onToggleSidebar={toggleSidebar}
            />
            <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900 p-4 lg:p-8">
              <CreateTicketPage />
            </main>
          </div>
        </div>
      } />
      <Route path="/users" element={
        <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans">
          <Sidebar 
            isOpen={isSidebarOpen}
            onToggle={toggleSidebar}
          />
          <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
            <Header 
              title="Manajemen Pengguna" 
              onCreateNewTicket={handleCreateNewTicket}
              theme={theme}
              onToggleTheme={toggleTheme}
              onToggleSidebar={toggleSidebar}
            />
            <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900 p-4 lg:p-8">
              <UserManagementPage />
            </main>
          </div>
        </div>
      } />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

/**
 * Komponen App dengan AuthProvider dan Router wrapper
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