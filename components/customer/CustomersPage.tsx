import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Customer, Ticket } from '../../types';
import { useCustomers } from '../../hooks/useCustomers';
import { useNotification } from '../../hooks/useNotification';
import { Icon } from '../layout/Icon';
import { LoadingSpinner, ErrorMessage, SearchInput, ConfirmationModal, SuccessMessage } from './components';
import { formatCurrency, formatDate, filterCustomers } from './utils/customerUtils';

interface CustomersPageProps {
  allTickets?: Ticket[];
}

/**
 * Halaman utama untuk menampilkan daftar customer
 * Bertanggung jawab untuk menampilkan tabel/kartu customer dan pencarian
 */
const CustomersPage: React.FC<CustomersPageProps> = ({ allTickets = [] }) => {
  const navigate = useNavigate();
  
  const {
    customers,
    loading,
    error,
    deleting,
    deleteCustomer,
    loadCustomers
  } = useCustomers();

  const { notification, showSuccess, hideNotification } = useNotification();
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<Customer | null>(null);

  // Load customers saat komponen mount
  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  // Filter customers berdasarkan search term
  const filteredCustomers = useMemo(() => {
    return filterCustomers(customers, searchTerm);
  }, [customers, searchTerm]);

  /**
   * Handle delete customer
   */
  const handleDeleteCustomer = async (customer: Customer) => {
    try {
      await deleteCustomer(customer.id);
      showSuccess(`Customer ${customer.name} berhasil dihapus!`);
      setDeleteConfirm(null);
    } catch (error) {
      console.error('Error deleting customer:', error);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Memuat data customer..." />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500">
                <Icon name="fas fa-users" className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Manajemen Customer</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  Kelola data customer dan informasi berlangganan
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate('/customers/new')}
              className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-6 py-3 rounded-lg hover:from-blue-600 hover:to-indigo-600 transition-all duration-200 flex items-center gap-2 shadow-lg"
            >
              <Icon name="fas fa-plus" className="w-5 h-5" />
              Tambah Customer
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <SearchInput
                value={searchTerm}
                onChange={setSearchTerm}
                size="lg"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">Total: {filteredCustomers.length} customer</span>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <ErrorMessage
            title="Terjadi Kesalahan"
            message={error}
            variant="error"
            className="mb-8"
          />
        )}

        {/* Success Message */}
        {notification.show && notification.variant === 'success' && (
          <SuccessMessage
            title={notification.title || 'Berhasil'}
            message={notification.message}
            variant="success"
            className="mb-8"
            onClose={hideNotification}
          />
        )}

        {/* Customer Table - Desktop */}
        <div className="hidden md:block bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 mb-8 overflow-hidden">
        {filteredCustomers.length === 0 ? (
          <div className="p-12 text-center">
            <div className="flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-700 mx-auto mb-6">
              <Icon name="fas fa-users" className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">Tidak ada customer</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto">
              {searchTerm ? 'Tidak ada customer yang sesuai dengan pencarian.' : 'Belum ada customer yang terdaftar. Mulai dengan menambahkan customer pertama.'}
            </p>
            {!searchTerm && (
              <button
                onClick={() => navigate('/customers/new')}
                className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-6 py-3 rounded-lg hover:from-blue-600 hover:to-indigo-600 transition-all duration-200 shadow-lg"
              >
                Tambah Customer Pertama
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Paket & Harga
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Kontak
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Tanggal Berlangganan
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Total Tiket
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {filteredCustomers.map((customer, index) => {
                  const customerTicketCount = allTickets.filter(t => t.customerNumber === customer.customerNumber).length;
                  const openTicketCount = allTickets.filter(t => 
                    t.customerNumber === customer.customerNumber && 
                    (t.status === 'OPEN' || t.status === 'IN_PROGRESS')
                  ).length;
                  
                  console.log(customer)
                  console.log("customerTicketCount", customerTicketCount);
                  console.log("openTicketCount", openTicketCount);
                  return (
                    <tr key={customer.id} className={`hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${index % 2 === 0 ? 'bg-white dark:bg-gray-800' : 'bg-gray-50/50 dark:bg-gray-750'}`}>
                      <td className="px-6 py-5">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 w-10 h-10">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center">
                              <span className="text-white font-semibold text-sm">{customer.name.charAt(0).toUpperCase()}</span>
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-semibold text-gray-900 dark:text-white">
                              {customer.name}
                            </div>
                            <div className="text-sm text-gray-500 dark:text-gray-400 font-mono">
                              {customer.customerNumber}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div>
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {customer.speed}
                          </div>
                          <div className="text-sm font-semibold text-green-600 dark:text-green-400">
                            {formatCurrency(customer.price)}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div>
                          <div className="flex items-center mb-1">
                            <Icon name="fas fa-phone" className="w-4 h-4 text-gray-400 mr-2" />
                            <span className="text-sm text-gray-900 dark:text-white">{customer.phoneNumber}</span>
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-xs">
                            {customer.address}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center">
                          <Icon name="fas fa-calendar" className="w-4 h-4 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-900 dark:text-white">{formatDate(customer.subscriptionDate)}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-center">
                        <div className="flex flex-col items-center gap-1">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                            {customerTicketCount} total
                          </span>
                          {openTicketCount > 0 && (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                              {openTicketCount} terbuka
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => {
                              console.log('🔘 CustomersPage: Tombol "Lihat Detail" diklik untuk customer:', customer.name, '(ID:', customer.id, ')');
                              navigate(`/customers/${customer.id}`);
                            }}
                            className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:text-blue-400 dark:hover:text-blue-300 dark:hover:bg-blue-900/20 rounded-lg transition-all duration-200"
                            title="Lihat Detail"
                          >
                            <Icon name="fas fa-eye" className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              console.log('🔘 CustomersPage: Tombol "Edit Customer" diklik untuk customer:', customer.name, '(ID:', customer.id, ')');
                              navigate(`/customers/${customer.id}/edit`);
                            }}
                            className="p-2 text-amber-600 hover:text-amber-800 hover:bg-amber-50 dark:text-amber-400 dark:hover:text-amber-300 dark:hover:bg-amber-900/20 rounded-lg transition-all duration-200"
                            title="Edit Customer"
                          >
                            <Icon name="fas fa-edit" className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              console.log('🔘 CustomersPage: Tombol "Hapus Customer" diklik untuk customer:', customer.name, '(ID:', customer.id, ')');
                              setDeleteConfirm(customer);
                            }}
                            className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-900/20 rounded-lg transition-all duration-200"
                            title="Hapus Customer"
                          >
                            <Icon name="fas fa-trash" className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

        {/* Customer Cards - Mobile */}
        <div className="md:hidden space-y-4 mb-8">
        {filteredCustomers.length > 0 ? (
          filteredCustomers.map(customer => {
            const customerTicketCount = allTickets.filter(t => t.customerNumber === customer.customerNumber).length;
            const openTicketCount = allTickets.filter(t => 
              t.customerNumber === customer.customerNumber && 
              (t.status === 'OPEN' || t.status === 'IN_PROGRESS')
            ).length;
            
            return (
              <div key={customer.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-5 border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all duration-200">
                <div className="flex items-start gap-4 mb-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center">
                      <span className="text-white font-semibold text-lg">{customer.name.charAt(0).toUpperCase()}</span>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 dark:text-white text-lg truncate">{customer.name}</h3>
                    <p className="text-sm font-mono text-gray-500 dark:text-gray-400 mt-1">{customer.customerNumber}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                      {customerTicketCount} tiket
                    </span>
                    {openTicketCount > 0 && (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                        {openTicketCount} terbuka
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Paket Internet</div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">{customer.speed}</div>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Harga Bulanan</div>
                    <div className="text-sm font-semibold text-green-600 dark:text-green-400">{formatCurrency(customer.price)}</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 mb-4">
                  <Icon name="fas fa-phone" className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">{customer.phoneNumber}</span>
                </div>
                
                <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-600">
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Berlangganan: {formatDate(customer.subscriptionDate)}
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => {
                        console.log('🔘 CustomersPage (Mobile): Tombol "Detail" diklik untuk customer:', customer.name, '(ID:', customer.id, ')');
                        navigate(`/customers/${customer.id}`);
                      }}
                      className="bg-blue-100 text-blue-700 hover:bg-blue-200 dark:bg-blue-900 dark:text-blue-300 dark:hover:bg-blue-800 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
                    >
                      Detail
                    </button>
                    <button 
                      onClick={() => {
                        console.log('🔘 CustomersPage (Mobile): Tombol "Edit" diklik untuk customer:', customer.name, '(ID:', customer.id, ')');
                        navigate(`/customers/${customer.id}/edit`);
                      }}
                      className="bg-amber-100 text-amber-700 hover:bg-amber-200 dark:bg-amber-900 dark:text-amber-300 dark:hover:bg-amber-800 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-10 text-center">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-700 mx-auto mb-4">
              <Icon name="fas fa-users" className="w-8 h-8 text-gray-400" />
            </div>
            <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
              {searchTerm ? 'Customer tidak ditemukan' : 'Belum ada customer'}
            </h4>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              {searchTerm 
                ? 'Coba ubah kata kunci pencarian Anda'
                : 'Mulai dengan menambahkan customer baru'
              }
            </p>
            {!searchTerm && (
              <button
                onClick={() => {
                  console.log('🔘 CustomersPage (Mobile): Tombol "Tambah Customer" diklik');
                  navigate('/customers/new');
                }}
                className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-4 py-2 rounded-lg hover:from-blue-600 hover:to-indigo-600 transition-all duration-200 shadow-lg"
              >
                Tambah Customer
              </button>
            )}
          </div>
        )}
      </div>

        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-xl transition-all duration-200">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center">
                  <Icon name="fas fa-users" className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Customer</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{customers.length}</p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Customer terdaftar</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-xl transition-all duration-200">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center">
                  <Icon name="fas fa-money-bill-wave" className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Pendapatan</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {formatCurrency(customers.reduce((sum, customer) => sum + customer.price, 0))}
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Pendapatan bulanan</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-xl transition-all duration-200">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
                  <Icon name="fas fa-search" className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Hasil Pencarian</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{filteredCustomers.length}</p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{searchTerm ? `Untuk "${searchTerm}"` : 'Semua customer'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <ConfirmationModal
          isOpen={true}
          title="Konfirmasi Hapus Customer"
          message={`Apakah Anda yakin ingin menghapus customer: ${deleteConfirm.name} (${deleteConfirm.customerNumber})? Semua data terkait customer ini akan ikut terhapus.`}
          confirmText="Ya, Hapus Customer"
          cancelText="Batal"
          onConfirm={() => handleDeleteCustomer(deleteConfirm)}
          onCancel={() => setDeleteConfirm(null)}
          loading={deleting}
          variant="danger"
        />
      )}
    </div>
  );
};

export default CustomersPage;