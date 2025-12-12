import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Customer } from '../../types';
import { useCustomers } from '../../hooks/useCustomers';
import { UpdateCustomerData } from '../../services/customerService';
import { useNotification } from '../../hooks/useNotification';
import { Icon } from '../layout/Icon';
import { LoadingSpinner, ErrorMessage, SuccessMessage } from './components';
import { validateCustomerForm, formatDate } from './utils/customerUtils';

/**
 * Halaman untuk mengedit customer yang sudah ada
 * Bertanggung jawab untuk menampilkan form edit dan menangani update customer
 */
const EditCustomers: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { customers, updateCustomer, loading, error } = useCustomers();
  const { notification, showSuccess, hideNotification } = useNotification();

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [formData, setFormData] = useState({
    customerNumber: '',
    name: '',
    phoneNumber: '',
    address: '',
    speed: '',
    price: 0,
    subscriptionDate: '',
    taxId: '',
    topology: '',
    notes: ''
  });

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Load customer data saat komponen mount
   */
  useEffect(() => {
    if (id && customers.length > 0) {
      const foundCustomer = customers.find(c => c.id === id);
      if (foundCustomer) {
        setCustomer(foundCustomer);
        setFormData({
          customerNumber: foundCustomer.customerNumber || '',
          name: foundCustomer.name,
          phoneNumber: foundCustomer.phoneNumber,
          address: foundCustomer.address,
          speed: foundCustomer.speed,
          price: foundCustomer.price,
          subscriptionDate: foundCustomer.subscriptionDate instanceof Date 
            ? foundCustomer.subscriptionDate.toISOString().split('T')[0]
            : new Date(foundCustomer.subscriptionDate).toISOString().split('T')[0],
          taxId: foundCustomer.taxId || '',
          topology: foundCustomer.topology || '',
          notes: foundCustomer.notes || ''
        });
      }
      setIsLoading(false);
    }
  }, [id, customers]);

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
    
    console.log('🔄 EditCustomers: Tombol Update Customer diklik', {
      customerId: customer?.id,
      customerName: customer?.name,
      formData: formData
    });
    
    if (!customer) {
      console.log('❌ EditCustomers: Customer tidak ditemukan');
      return;
    }

    console.log('🔍 EditCustomers: Memulai validasi form data');
    // Validasi form dengan parameter isEdit: true untuk melewati validasi customerNumber
    const { errors } = validateCustomerForm(formData, true);
    if (Object.keys(errors).length > 0) {
      console.log('❌ EditCustomers: Validasi form gagal', errors);
      setValidationErrors(errors);
      return;
    }
    console.log('✅ EditCustomers: Validasi form berhasil');

    console.log('🚀 EditCustomers: Memulai proses update customer ke backend');
    setIsSubmitting(true);
    try {
      // Hanya kirim data yang perlu diupdate sesuai UpdateCustomerData interface
      // CustomerNumber menggunakan data dari customer yang ada, tidak dari formData
      const updateData: UpdateCustomerData = {
        customerNumber: customer.customerNumber, // Gunakan customerNumber yang sudah ada
        name: formData.name,
        subscriptionDate: new Date(formData.subscriptionDate), // Convert ke Date object
        speed: formData.speed,
        price: formData.price,
        taxId: formData.taxId,
        phoneNumber: formData.phoneNumber,
        address: formData.address,
        topology: formData.topology,
        notes: formData.notes
      };

      console.log('📤 EditCustomers: Mengirim data update ke useCustomers hook', updateData);
      const updatedCustomer = await updateCustomer(customer.id, updateData);
      
      console.log('✅ EditCustomers: Update customer berhasil, data terbaru:', {
        id: customer.id,
        name: formData.name,
        customerNumber: customer.customerNumber
      });
      
      console.log('📢 EditCustomers: Menampilkan notifikasi sukses');
      showSuccess('Customer berhasil diupdate!');
      
      console.log('🔄 EditCustomers: Navigasi kembali ke halaman customers');
      navigate(`/customers/${customer.id}`);
    } catch (error) {
      console.error('❌ EditCustomers: Error saat update customer:', error);
      console.log('📢 EditCustomers: Error akan ditampilkan melalui error state');
    } finally {
      setIsSubmitting(false);
      console.log('🏁 EditCustomers: Proses handleSubmit selesai');
    }
  };

  /**
   * Handle cancel dan kembali ke halaman customers
   */
  const handleCancel = () => {
    navigate('/customers');
  };

  if (loading || isLoading) {
    return <LoadingSpinner message="Memuat data customer..." />;
  }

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
                onClick={() => navigate('/customers')}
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
          <div className="flex items-center gap-4">
            <button
              onClick={handleCancel}
              className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700 rounded-lg transition-all duration-200"
            >
              <Icon name="fas fa-arrow-left" className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-4">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-r from-amber-500 to-orange-500">
                <Icon name="fas fa-user-edit" className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Edit Customer</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  Edit informasi customer: {customer.name} ({customer.customerNumber})
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <ErrorMessage
            title="Gagal Mengupdate Customer"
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

        {/* Form */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
          <form onSubmit={handleSubmit} className="p-8">
            {/* Customer Info */}
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center">
                  <span className="text-white font-semibold text-lg">{customer.name.charAt(0).toUpperCase()}</span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">{customer.name}</h3>
                  <p className="text-sm font-mono text-gray-500 dark:text-gray-400">{customer.customerNumber}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">Berlangganan sejak: {formatDate(customer.subscriptionDate)}</p>
                </div>
              </div>
            </div>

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
                  console.log('🔘 EditCustomers: Tombol "Batal" diklik untuk customer:', customer?.name, '(ID:', customer?.id, ')');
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
                  console.log('🔘 EditCustomers: Tombol "Update Customer" diklik untuk customer:', customer?.name, '(ID:', customer?.id, ') dengan data:', {
                    name: formData.name,
                    phoneNumber: formData.phoneNumber,
                    speed: formData.speed,
                    price: formData.price
                  });
                }}
                className="flex-1 sm:flex-none bg-gradient-to-r from-amber-500 to-orange-500 text-white px-8 py-3 rounded-lg hover:from-amber-600 hover:to-orange-600 transition-all duration-200 font-medium shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <Icon name="fas fa-save" className="w-5 h-5" />
                    Update Customer
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Info */}
        <div className="mt-8 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-6">
          <div className="flex items-start gap-3">
            <Icon name="fas fa-exclamation-triangle" className="w-5 h-5 text-amber-500 mt-0.5" />
            <div>
              <h4 className="font-medium text-amber-900 dark:text-amber-100 mb-2">Perhatian</h4>
              <ul className="text-sm text-amber-800 dark:text-amber-200 space-y-1">
                <li>• Perubahan data customer akan mempengaruhi semua tiket yang terkait</li>
                <li>• Pastikan informasi yang dimasukkan sudah benar sebelum menyimpan</li>
                <li>• Nomor customer tidak dapat diubah setelah dibuat</li>
                <li>• Perubahan harga tidak akan mempengaruhi tiket yang sudah ada</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditCustomers;