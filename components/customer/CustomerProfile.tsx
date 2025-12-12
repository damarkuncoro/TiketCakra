import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCustomers } from '../../hooks/useCustomers';
import { useNotification } from '../../hooks/useNotification';
import { Customer } from '../../types';
import { Icon } from '../layout/Icon';
import LoadingSpinner from '../customer/components/LoadingSpinner';
import ErrorMessage from '../customer/components/ErrorMessage';
import SuccessMessage from '../customer/components/SuccessMessage';
import { formatDate, formatCurrency } from '../customer/utils/customerUtils';

/**
 * Komponen halaman profile/details customer
 * Menampilkan informasi lengkap customer secara detail
 */
export const CustomerProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { customers, loading, error, deleteCustomer } = useCustomers();
  const { notification, showSuccess, showError, hideNotification } = useNotification();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  /**
   * Effect untuk mencari customer berdasarkan ID
   */
  useEffect(() => {
    if (id && customers.length > 0) {
      const foundCustomer = customers.find(c => c.id === id);
      setCustomer(foundCustomer || null);
    }
  }, [id, customers]);

  /**
   * Handle navigasi kembali ke halaman customers
   */
  const handleBack = () => {
    navigate('/customers');
  };

  /**
   * Handle navigasi ke halaman edit customer
   */
  const handleEdit = () => {
    if (customer) {
      navigate(`/customers/${customer.id}/edit`);
    }
  };

  /**
   * Handle konfirmasi delete customer
   */
  const handleDeleteConfirm = () => {
    setShowDeleteConfirm(true);
  };

  /**
   * Handle cancel delete customer
   */
  const handleDeleteCancel = () => {
    setShowDeleteConfirm(false);
  };

  /**
   * Handle delete customer
   */
  const handleDelete = async () => {
    if (!customer) return;

    setIsDeleting(true);
    try {
      await deleteCustomer(customer.id);
      showSuccess(`Customer ${customer.name} berhasil dihapus!`);
      setShowDeleteConfirm(false);
      navigate('/customers');
    } catch (error) {
      console.error('Error deleting customer:', error);
      showError('Gagal menghapus customer. Silakan coba lagi.');
    } finally {
      setIsDeleting(false);
    }
  };

  /**
   * Render loading state
   */
  if (loading) {
    return <LoadingSpinner message="Memuat data customer..." />;
  }

  /**
   * Render customer not found state
   */
  if (!customer) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4 py-8">
          <ErrorMessage
            title="Customer Tidak Ditemukan"
            message="Customer yang Anda cari tidak ditemukan atau telah dihapus."
            variant="error"
            action={
              <button
                onClick={handleBack}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
              >
                Kembali ke Daftar Customer
              </button>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={handleBack}
                className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700 rounded-lg transition-all duration-200"
              >
                <Icon name="fas fa-arrow-left" className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500">
                  <span className="text-white font-bold text-2xl">
                    {customer.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
                    {customer.name}
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400 mt-1">
                    Customer ID: {customer.customerNumber}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                      <Icon name="fas fa-check-circle" className="w-3 h-3 mr-1" />
                      Aktif
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      Bergabung sejak {formatDate(customer.subscriptionDate)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <button
                onClick={handleEdit}
                className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors"
              >
                <Icon name="fas fa-edit" className="w-4 h-4" />
                Edit
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                <Icon name="fas fa-trash" className="w-4 h-4" />
                Hapus
              </button>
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

        {/* Success Notification */}
        {notification.show && notification.variant === 'success' && (
          <SuccessMessage
            title={notification.title || "Berhasil!"}
            message={notification.message}
            className="mb-8"
            onClose={hideNotification}
          />
        )}

        {/* Customer Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Informasi Dasar */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                  <Icon name="fas fa-user" className="w-5 h-5 text-blue-500" />
                  Informasi Dasar
                </h2>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Nama Lengkap
                    </label>
                    <p className="text-lg font-semibold text-gray-800 dark:text-white">
                      {customer.name}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Nomor Customer
                    </label>
                    <p className="text-lg font-mono font-semibold text-gray-800 dark:text-white">
                      {customer.customerNumber}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Nomor Telepon
                    </label>
                    <p className="text-lg text-gray-800 dark:text-white flex items-center gap-2">
                      <Icon name="fas fa-phone" className="w-4 h-4 text-green-500" />
                      {customer.phoneNumber}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Tanggal Berlangganan
                    </label>
                    <p className="text-lg text-gray-800 dark:text-white flex items-center gap-2">
                      <Icon name="fas fa-calendar" className="w-4 h-4 text-blue-500" />
                      {formatDate(customer.subscriptionDate)}
                    </p>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Alamat
                  </label>
                  <p className="text-lg text-gray-800 dark:text-white flex items-start gap-2">
                    <Icon name="fas fa-map-marker-alt" className="w-4 h-4 text-red-500 mt-1" />
                    {customer.address}
                  </p>
                </div>
                {customer.taxId && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Tax ID
                    </label>
                    <p className="text-lg font-mono text-gray-800 dark:text-white">
                      {customer.taxId}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Informasi Paket */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                  <Icon name="fas fa-wifi" className="w-5 h-5 text-green-500" />
                  Informasi Paket
                </h2>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Kecepatan Internet
                    </label>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400 flex items-center gap-2">
                      <Icon name="fas fa-tachometer-alt" className="w-5 h-5" />
                      {customer.speed}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Harga Bulanan
                    </label>
                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 flex items-center gap-2">
                      <Icon name="fas fa-money-bill-wave" className="w-5 h-5" />
                      {formatCurrency(customer.price)}
                    </p>
                  </div>
                </div>
                {customer.topology && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Topologi
                    </label>
                    <p className="text-lg text-gray-800 dark:text-white flex items-center gap-2">
                      <Icon name="fas fa-network-wired" className="w-4 h-4 text-purple-500" />
                      {customer.topology}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Catatan */}
            {customer.notes && (
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                    <Icon name="fas fa-sticky-note" className="w-5 h-5 text-yellow-500" />
                    Catatan
                  </h2>
                </div>
                <div className="p-6">
                  <p className="text-gray-800 dark:text-white whitespace-pre-wrap">
                    {customer.notes}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar - Quick Actions & Stats */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
                  <Icon name="fas fa-bolt" className="w-4 h-4 text-yellow-500" />
                  Quick Actions
                </h3>
              </div>
              <div className="p-6 space-y-3">
                <button
                  onClick={handleEdit}
                  className="w-full flex items-center gap-3 p-3 text-left bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/30 transition-colors"
                >
                  <Icon name="fas fa-edit" className="w-4 h-4" />
                  Edit Customer
                </button>
                <button
                  onClick={() => window.open(`https://wa.me/${customer.phoneNumber}`)}
                  className="w-full flex items-center gap-3 p-3 text-left bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors"
                >
                  <Icon name="fas fa-phone" className="w-4 h-4" />
                  Hubungi Customer via WhatsApp
                </button>
                <button
                  onClick={() => {
                    console.log('CustomerProfile: Navigating to create ticket with customer ID:', customer.id);
                    navigate('/create-ticket', { state: { customerId: customer.id } });
                  }}
                  className="w-full flex items-center gap-3 p-3 text-left bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                >
                  <Icon name="fas fa-ticket-alt" className="w-4 h-4" />
                  Buat Tiket
                </button>
              </div>
            </div>

            {/* Customer Stats */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
                  <Icon name="fas fa-chart-bar" className="w-4 h-4 text-blue-500" />
                  Statistik
                </h3>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Icon name="fas fa-calendar-check" className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">Lama Berlangganan</span>
                  </div>
                  <span className="font-semibold text-gray-800 dark:text-white">
                    {Math.floor((new Date().getTime() - new Date(customer.subscriptionDate).getTime()) / (1000 * 60 * 60 * 24))} hari
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Icon name="fas fa-money-bill" className="w-4 h-4 text-blue-500" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">Total Pembayaran</span>
                  </div>
                  <span className="font-semibold text-gray-800 dark:text-white">
                    {formatCurrency(customer.price * Math.ceil((new Date().getTime() - new Date(customer.subscriptionDate).getTime()) / (1000 * 60 * 60 * 24 * 30)))}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Icon name="fas fa-ticket-alt" className="w-4 h-4 text-purple-500" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">Total Tiket</span>
                  </div>
                  <span className="font-semibold text-gray-800 dark:text-white">0</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 max-w-md w-full mx-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30">
                  <Icon name="fas fa-exclamation-triangle" className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800 dark:text-white">
                    Konfirmasi Hapus
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Tindakan ini tidak dapat dibatalkan
                  </p>
                </div>
              </div>
              <p className="text-gray-700 dark:text-gray-300 mb-6">
                Apakah Anda yakin ingin menghapus customer <strong>{customer.name}</strong>? 
                Semua data terkait customer ini akan dihapus secara permanen.
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={handleDeleteCancel}
                  disabled={isDeleting}
                  className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isDeleting ? (
                    <>
                      <Icon name="fas fa-spinner" className="w-4 h-4 animate-spin" />
                      Menghapus...
                    </>
                  ) : (
                    <>
                      <Icon name="fas fa-trash" className="w-4 h-4" />
                      Hapus
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerProfile;