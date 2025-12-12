import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Customer } from '../../types';
import { useCustomers } from '../../hooks/useCustomers';
import { useNotification } from '../../hooks/useNotification';
import { Icon } from '../layout/Icon';
import { LoadingSpinner, ErrorMessage, SuccessMessage } from './components';
import { generateCustomerNumber, validateCustomerForm } from './utils/customerUtils';

/**
 * Halaman untuk membuat customer baru
 * Bertanggung jawab untuk menampilkan form dan menangani pembuatan customer
 */
const NewCustomers: React.FC = () => {
  const navigate = useNavigate();
  const { createCustomer, loading, error } = useCustomers();
  const { notification, showSuccess, hideNotification } = useNotification();

  const [formData, setFormData] = useState({
    customerNumber: generateCustomerNumber(), // Generate customer number saat inisialisasi
    name: '',
    phoneNumber: '',
    address: '',
    speed: '',
    price: 0,
    subscriptionDate: new Date().toISOString().split('T')[0],
    taxId: '',
    topology: '',
    notes: ''
  });

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  /**
   * Handle perubahan input form
   */
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'price' ? parseFloat(value) || 0 : value
    }));

    // Clear validation error untuk field yang sedang diubah
    if (validationErrors[name]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  /**
   * Handle submit form
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validasi form untuk create customer (isEdit: false, default)
    const { errors } = validateCustomerForm(formData, false);
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const customerData: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'> = {
        ...formData,
        subscriptionDate: new Date(formData.subscriptionDate) // Convert ke Date object
      };

      await createCustomer(customerData);
      showSuccess(`Customer ${formData.name} berhasil ditambahkan!`);
      navigate('/customers');
    } catch (error) {
      console.error('Error creating customer:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Handle cancel dan kembali ke halaman customers
   */
  const handleCancel = () => {
    navigate('/customers');
  };

  if (loading && !isSubmitting) {
    return <LoadingSpinner message="Memuat form..." />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={handleCancel}
              className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700 rounded-lg transition-all duration-200"
            >
              <Icon name="fas fa-arrow-left" className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-4">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-r from-green-500 to-emerald-500">
                <Icon name="fas fa-user-plus" className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Tambah Customer Baru</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  Isi form di bawah untuk menambahkan customer baru
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <ErrorMessage
            title="Gagal Membuat Customer"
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

        {/* Form */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
          <form onSubmit={handleSubmit} className="p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Informasi Dasar */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <Icon name="fas fa-user" className="w-5 h-5 text-blue-500" />
                    Informasi Dasar
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Nama Lengkap *
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                          validationErrors.name ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Masukkan nama lengkap customer"
                      />
                      {validationErrors.name && (
                        <p className="mt-1 text-sm text-red-600 dark:text-red-400">{validationErrors.name}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Nomor Telepon *
                      </label>
                      <input
                        type="tel"
                        id="phoneNumber"
                        name="phoneNumber"
                        value={formData.phoneNumber}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                          validationErrors.phoneNumber ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Contoh: 08123456789"
                      />
                      {validationErrors.phoneNumber && (
                        <p className="mt-1 text-sm text-red-600 dark:text-red-400">{validationErrors.phoneNumber}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="address" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Alamat *
                      </label>
                      <textarea
                        id="address"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        rows={3}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 dark:bg-gray-700 dark:border-gray-600 dark:text-white resize-none ${
                          validationErrors.address ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Masukkan alamat lengkap customer"
                      />
                      {validationErrors.address && (
                        <p className="mt-1 text-sm text-red-600 dark:text-red-400">{validationErrors.address}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Informasi Paket */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <Icon name="fas fa-wifi" className="w-5 h-5 text-green-500" />
                    Informasi Paket
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="speed" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Kecepatan Internet *
                      </label>
                      <input
                        type="text"
                        id="speed"
                        name="speed"
                        value={formData.speed}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                          validationErrors.speed ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Contoh: 100 Mbps"
                      />
                      {validationErrors.speed && (
                        <p className="mt-1 text-sm text-red-600 dark:text-red-400">{validationErrors.speed}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="price" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Harga Bulanan *
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400">Rp</span>
                        <input
                          type="number"
                          id="price"
                          name="price"
                          value={formData.price}
                          onChange={handleInputChange}
                          min="0"
                          step="1000"
                          className={`w-full pl-12 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                            validationErrors.price ? 'border-red-500' : 'border-gray-300'
                          }`}
                          placeholder="0"
                        />
                      </div>
                      {validationErrors.price && (
                        <p className="mt-1 text-sm text-red-600 dark:text-red-400">{validationErrors.price}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="subscriptionDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Tanggal Berlangganan *
                      </label>
                      <input
                        type="date"
                        id="subscriptionDate"
                        name="subscriptionDate"
                        value={formData.subscriptionDate}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                          validationErrors.subscriptionDate ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {validationErrors.subscriptionDate && (
                        <p className="mt-1 text-sm text-red-600 dark:text-red-400">{validationErrors.subscriptionDate}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex flex-col sm:flex-row gap-4 pt-8 mt-8 border-t border-gray-200 dark:border-gray-600">
              <button
                type="button"
                onClick={() => {
                  console.log('🔘 NewCustomers: Tombol "Batal" diklik');
                  handleCancel();
                }}
                className="flex-1 sm:flex-none px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 font-medium"
                disabled={isSubmitting}
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                onClick={() => {
                  console.log('🔘 NewCustomers: Tombol "Simpan Customer" diklik dengan data:', {
                    name: formData.name,
                    phoneNumber: formData.phoneNumber,
                    speed: formData.speed,
                    price: formData.price
                  });
                }}
                className="flex-1 sm:flex-none bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-8 py-3 rounded-lg hover:from-blue-600 hover:to-indigo-600 transition-all duration-200 font-medium shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <Icon name="fas fa-save" className="w-5 h-5" />
                    Simpan Customer
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Info */}
        <div className="mt-8 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6">
          <div className="flex items-start gap-3">
            <Icon name="fas fa-info-circle" className="w-5 h-5 text-blue-500 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">Informasi Penting</h4>
              <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                <li>• Nomor customer akan dibuat otomatis setelah data disimpan</li>
                <li>• Pastikan nomor telepon aktif untuk komunikasi</li>
                <li>• Alamat harus lengkap untuk keperluan instalasi</li>
                <li>• Harga yang dimasukkan adalah tarif bulanan</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewCustomers;