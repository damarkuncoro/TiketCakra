import React, { useState, useEffect } from 'react';
import { Customer } from '../../types';
import { useCustomers } from '../../hooks/useCustomers';
import { useNotification } from '../../hooks/useNotification';
import { Icon } from '../layout/Icon';
import CustomerForm from './CustomerForm';
import { CustomerDetailModal } from '../modals';
import { CreateCustomerData, UpdateCustomerData } from '../../services/customerService';
import { LoadingSpinner, ErrorMessage, SearchInput, StatCard, ConfirmationModal, SuccessMessage } from './components';
import { formatCurrency, formatDate, filterCustomers, calculateTotalRevenue } from './utils/customerUtils';

/**
 * Komponen utama untuk manajemen customer dengan fitur CRUD lengkap
 */
const CustomerManagement: React.FC = () => {
  const {
    customers,
    loading,
    error,
    creating,
    updating,
    deleting,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    loadCustomers
  } = useCustomers();

  const { notification, showSuccess, hideNotification } = useNotification();
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<Customer | null>(null);

  // Load customers saat komponen mount
  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  /**
   * Filter customers berdasarkan search term
   */
  const filteredCustomers = filterCustomers(customers, searchTerm);

  // Log filtered results when search term changes
  useEffect(() => {
    if (searchTerm) {
      console.log('🔍 CustomerManagement: Filtered customers count:', filteredCustomers.length, 'dari total:', customers.length);
    }
  }, [searchTerm, filteredCustomers.length, customers.length]);

  /**
   * Handle create customer
   */
  const handleCreateCustomer = async (data: CreateCustomerData) => {
    console.log('🔄 CustomerManagement: Memulai handleCreateCustomer untuk:', data.name);
    try {
      await createCustomer(data);
      showSuccess(`Customer ${data.name} berhasil ditambahkan!`);
      console.log('✅ CustomerManagement: Berhasil create customer, menutup modal');
      setShowCreateForm(false);
    } catch (error) {
      console.error('❌ CustomerManagement: Error saat handleCreateCustomer:', error);
    }
  };

  /**
   * Handle update customer
   */
  const handleUpdateCustomer = async (data: UpdateCustomerData) => {
    if (!editingCustomer) {
      console.log('❌ CustomerManagement: Tidak ada customer yang dipilih untuk update');
      return;
    }
    
    console.log('🔄 CustomerManagement: Memulai handleUpdateCustomer untuk ID:', editingCustomer.id);
    try {
      await updateCustomer(editingCustomer.id, data);
      showSuccess(`Customer ${editingCustomer.name} berhasil diperbarui!`);
      console.log('✅ CustomerManagement: Berhasil update customer, menutup modal');
      setEditingCustomer(null);
    } catch (error) {
      console.error('❌ CustomerManagement: Error saat handleUpdateCustomer:', error);
    }
  };

  /**
   * Handle delete customer
   */
  const handleDeleteCustomer = async (customer: Customer) => {
    console.log('🔄 CustomerManagement: Memulai handleDeleteCustomer untuk:', customer.name);
    try {
      await deleteCustomer(customer.id);
      showSuccess(`Customer ${customer.name} berhasil dihapus!`);
      console.log('✅ CustomerManagement: Berhasil delete customer');
      setDeleteConfirm(null);
    } catch (error) {
      console.error('❌ CustomerManagement: Error saat delete customer:', error);
    }
  };

  // Format functions sudah dipindahkan ke utils/customerUtils.ts

  if (loading) {
    return <LoadingSpinner message="Memuat data customer..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Manajemen Customer</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Kelola data customer dan informasi berlangganan
          </p>
        </div>
        <button
          onClick={() => {
            console.log('🔘 CustomerManagement: Tombol "Tambah Customer" diklik');
            setShowCreateForm(true);
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          <Icon name="fas fa-plus" className="w-4 h-4" />
          Tambah Customer
        </button>
      </div>

      {/* Search */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
        <SearchInput
          value={searchTerm}
          onChange={(value) => {
            console.log('🔍 CustomerManagement: Search term changed:', value);
            setSearchTerm(value);
          }}
        />
      </div>

      {/* Error Message */}
      {error && (
        <ErrorMessage
          title="Terjadi Kesalahan"
          message={error}
          variant="error"
        />
      )}

      {/* Success Message */}
      {notification.show && notification.variant === 'success' && (
        <SuccessMessage
          title={notification.title || 'Berhasil'}
          message={notification.message}
          variant="success"
          onClose={hideNotification}
        />
      )}

      {/* Customer List */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
        {filteredCustomers.length === 0 ? (
          <div className="p-8 text-center">
            <Icon name="fas fa-users" className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              {searchTerm ? 'Customer tidak ditemukan' : 'Belum ada customer'}
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              {searchTerm 
                ? 'Coba ubah kata kunci pencarian Anda'
                : 'Mulai dengan menambahkan customer baru'
              }
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Paket & Harga
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Kontak
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Tanggal Berlangganan
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {customer.name}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {customer.customerNumber}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {customer.speed}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {formatCurrency(customer.price)}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm text-gray-900 dark:text-white">
                          {customer.phoneNumber}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-xs">
                          {customer.address}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {formatDate(customer.subscriptionDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            console.log('🔘 CustomerManagement: Tombol "Lihat Detail" diklik untuk customer:', customer.name, '(ID:', customer.id, ')');
                            setSelectedCustomer(customer);
                          }}
                          className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                          title="Lihat Detail"
                        >
                          <Icon name="fas fa-eye" className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            console.log('🔘 CustomerManagement: Tombol "Edit Customer" diklik untuk customer:', customer.name, '(ID:', customer.id, ')');
                            setEditingCustomer(customer);
                          }}
                          className="text-yellow-600 hover:text-yellow-900 dark:text-yellow-400 dark:hover:text-yellow-300"
                          title="Edit Customer"
                        >
                          <Icon name="fas fa-edit" className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            console.log('🔘 CustomerManagement: Tombol "Hapus Customer" diklik untuk customer:', customer.name, '(ID:', customer.id, ')');
                            setDeleteConfirm(customer);
                          }}
                          className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                          title="Hapus Customer"
                        >
                          <Icon name="fas fa-trash" className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          title="Total Customer"
          value={customers.length}
          icon="fas fa-users"
          iconColor="text-blue-600"
        />
        
        <StatCard
          title="Total Pendapatan"
          value={formatCurrency(calculateTotalRevenue(customers))}
          icon="fas fa-money-bill-wave"
          iconColor="text-green-600"
        />
        
        <StatCard
          title="Hasil Pencarian"
          value={filteredCustomers.length}
          icon="fas fa-search"
          iconColor="text-purple-600"
        />
      </div>

      {/* Create Form Modal */}
      {showCreateForm && (
        <CustomerForm
          title="Tambah Customer Baru"
          onSubmit={handleCreateCustomer}
          onCancel={() => setShowCreateForm(false)}
          loading={creating}
        />
      )}

      {/* Edit Form Modal */}
      {editingCustomer && (
        <CustomerForm
          customer={editingCustomer}
          title="Edit Customer"
          onSubmit={handleUpdateCustomer}
          onCancel={() => setEditingCustomer(null)}
          loading={updating}
        />
      )}

      {/* Detail Modal */}
      {selectedCustomer && (
        <CustomerDetailModal
          customer={selectedCustomer}
          onClose={() => setSelectedCustomer(null)}
        />
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!deleteConfirm}
        title="Konfirmasi Hapus"
        message="Apakah Anda yakin ingin menghapus customer ini?"
        confirmText="Hapus"
        cancelText="Batal"
        onConfirm={() => deleteConfirm && handleDeleteCustomer(deleteConfirm)}
        onCancel={() => setDeleteConfirm(null)}
        loading={deleting}
        variant="danger"
      >
        {deleteConfirm && (
          <div className="text-sm">
            <div className="font-medium text-gray-900 dark:text-white">
              {deleteConfirm.name}
            </div>
            <div className="text-gray-500 dark:text-gray-400">
              {deleteConfirm.customerNumber}
            </div>
          </div>
        )}
      </ConfirmationModal>
    </div>
  );
};

export default CustomerManagement;