import React, { useState, useEffect } from 'react';
import { Customer } from '../../types';
import { CreateCustomerData, UpdateCustomerData } from '../../services/customerService';
import { Icon } from '../layout/Icon';
import { generateCustomerNumber, validateCustomerForm, formatDate } from './utils/customerUtils';

interface CustomerFormProps {
  customer?: Customer;
  onSubmit: (data: CreateCustomerData | UpdateCustomerData) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
  title: string;
}

/**
 * Komponen form untuk create dan update customer
 */
const CustomerForm: React.FC<CustomerFormProps> = ({
  customer,
  onSubmit,
  onCancel,
  loading = false,
  title
}) => {
  const [formData, setFormData] = useState({
    customerNumber: customer?.customerNumber || '',
    name: customer?.name || '',
    subscriptionDate: customer?.subscriptionDate 
      ? (customer.subscriptionDate instanceof Date 
          ? customer.subscriptionDate.toISOString().split('T')[0]
          : new Date(customer.subscriptionDate).toISOString().split('T')[0])
      : '',
    speed: customer?.speed || '',
    price: customer?.price || 0,
    taxId: customer?.taxId || '',
    phoneNumber: customer?.phoneNumber || '',
    address: customer?.address || '',
    topology: customer?.topology || '',
    notes: customer?.notes || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  /**
   * Handle perubahan input
   */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    console.log('🔄 CustomerForm: Input change -', name, ':', value);
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value
    }));
    
    // Clear error saat user mulai mengetik
    if (errors[name]) {
      console.log('🧹 CustomerForm: Clearing error untuk field:', name);
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  /**
   * Validasi form
   */
  const validateForm = (): boolean => {
    console.log('🔄 CustomerForm: Memulai validasi form');
    // Tentukan apakah sedang dalam mode edit berdasarkan ada tidaknya customer prop
    const isEdit = !!customer;
    const { errors: newErrors, isValid } = validateCustomerForm(formData, isEdit);
    setErrors(newErrors);
    console.log(isValid ? '✅' : '❌', 'CustomerForm: Hasil validasi form:', isValid ? 'valid' : 'invalid', `(mode: ${isEdit ? 'edit' : 'create'})`);
    if (!isValid) {
      console.log('📝 CustomerForm: Errors ditemukan:', Object.keys(newErrors));
    }
    return isValid;
  };

  /**
   * Handle submit form
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('🔄 CustomerForm: Memulai handleSubmit');
    console.log('📝 CustomerForm: Data form:', { 
      mode: customer ? 'edit' : 'create',
      customerNumber: formData.customerNumber,
      name: formData.name,
      speed: formData.speed,
      price: formData.price
    });
    
    if (!validateForm()) {
      console.log('❌ CustomerForm: Validasi form gagal');
      return;
    }

    console.log('✅ CustomerForm: Validasi form berhasil, memulai submit');
    
    try {
      const submitData = {
        ...formData,
        subscriptionDate: new Date(formData.subscriptionDate),
        taxId: formData.taxId || undefined,
        topology: formData.topology || undefined,
        notes: formData.notes || undefined,
      };

      if (customer) {
        console.log('🔄 CustomerForm: Mode edit - updating customer');
      } else {
        console.log('🔄 CustomerForm: Mode create - creating new customer');
      }

      await onSubmit(submitData);
      console.log('✅ CustomerForm: Submit berhasil');
    } catch (error) {
      console.error('❌ CustomerForm: Error saat submit:', error);
    }
  };

  /**
   * Generate nomor customer otomatis
   */
  const handleGenerateCustomerNumber = () => {
    console.log('🔄 CustomerForm: Memulai generateCustomerNumber');
    const customerNumber = generateCustomerNumber();
    
    console.log('📝 CustomerForm: Generated customer number:', customerNumber);
    setFormData(prev => ({ ...prev, customerNumber }));
    console.log('✅ CustomerForm: Customer number berhasil di-set');
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className={`p-6 border-b border-gray-200 dark:border-gray-700 ${
        customer ? 'bg-amber-50 dark:bg-amber-900/10' : 'bg-blue-50 dark:bg-blue-900/10'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${
            customer ? 'bg-amber-100 dark:bg-amber-900/20' : 'bg-blue-100 dark:bg-blue-900/20'
          }`}>
            <Icon 
              name={customer ? "fas fa-user-edit" : "fas fa-user-plus"} 
              className={`w-5 h-5 ${
                customer ? 'text-amber-600 dark:text-amber-400' : 'text-blue-600 dark:text-blue-400'
              }`} 
            />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white">{title}</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              {customer ? 'Perbarui informasi customer yang sudah ada' : 'Tambahkan customer baru ke sistem'}
            </p>
            {customer && (
              <div className="mt-2 flex items-center gap-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">
                  <Icon name="fas fa-edit" className="w-3 h-3 mr-1" />
                  Mode Edit
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  ID: {customer.customerNumber}
                </span>
              </div>
            )}
            {!customer && (
              <div className="mt-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                  <Icon name="fas fa-plus" className="w-3 h-3 mr-1" />
                  Mode Tambah
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Nomor Customer */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                <Icon name="fas fa-id-card" className="w-4 h-4 mr-2 inline" />
                Nomor Customer *
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  name="customerNumber"
                  value={formData.customerNumber}
                  onChange={handleChange}
                  className={`flex-1 px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white transition-colors ${
                    errors.customerNumber ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                  } ${customer ? 'bg-gray-50 dark:bg-gray-700 cursor-not-allowed' : ''}`}
                  placeholder="Masukkan nomor customer"
                  disabled={loading || !!customer}
                  readOnly={!!customer}
                />
                {!customer && (
                  <button
                    type="button"
                    onClick={() => {
                      console.log('🔘 CustomerForm: Tombol "Generate Customer Number" diklik');
                      handleGenerateCustomerNumber();
                    }}
                    className="px-4 py-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors border border-blue-200 dark:border-blue-800"
                    disabled={loading}
                    title="Generate otomatis"
                  >
                    <Icon name="fas fa-magic" className="w-4 h-4" />
                  </button>
                )}
                {customer && (
                  <div className="px-4 py-3 bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-lg border border-gray-200 dark:border-gray-600 text-sm">
                    <Icon name="fas fa-lock" className="w-4 h-4 mr-2 inline" />
                    Tidak dapat diubah
                  </div>
                )}
              </div>
              {errors.customerNumber && (
                <p className="text-red-500 text-sm mt-1 flex items-center">
                  <Icon name="fas fa-exclamation-circle" className="w-4 h-4 mr-1" />
                  {errors.customerNumber}
                </p>
              )}
            </div>

            {/* Nama */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                <Icon name="fas fa-user" className="w-4 h-4 mr-2 inline" />
                Nama Customer *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white transition-colors ${
                  errors.name ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                }`}
                placeholder="Masukkan nama customer"
                disabled={loading}
              />
              {errors.name && (
                <p className="text-red-500 text-sm mt-1 flex items-center">
                  <Icon name="fas fa-exclamation-circle" className="w-4 h-4 mr-1" />
                  {errors.name}
                </p>
              )}
            </div>

            {/* Tanggal Berlangganan */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                <Icon name="fas fa-calendar" className="w-4 h-4 mr-2 inline" />
                Tanggal Berlangganan *
              </label>
              <input
                type="date"
                name="subscriptionDate"
                value={formData.subscriptionDate}
                onChange={handleChange}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white transition-colors ${
                  errors.subscriptionDate ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                }`}
                disabled={loading}
              />
              {errors.subscriptionDate && (
                <p className="text-red-500 text-sm mt-1 flex items-center">
                  <Icon name="fas fa-exclamation-circle" className="w-4 h-4 mr-1" />
                  {errors.subscriptionDate}
                </p>
              )}
            </div>

            {/* Paket Speed */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                <Icon name="fas fa-tachometer-alt" className="w-4 h-4 mr-2 inline" />
                Paket Speed *
              </label>
              <select
                name="speed"
                value={formData.speed}
                onChange={handleChange}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white transition-colors ${
                  errors.speed ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                }`}
                disabled={loading}
              >
                <option value="">Pilih paket speed</option>
                <option value="10 Mbps">10 Mbps - Paket Basic</option>
                <option value="20 Mbps">20 Mbps - Paket Standard</option>
                <option value="50 Mbps">50 Mbps - Paket Premium</option>
                <option value="100 Mbps">100 Mbps - Paket Pro</option>
                <option value="200 Mbps">200 Mbps - Paket Business</option>
                <option value="500 Mbps">500 Mbps - Paket Enterprise</option>
                <option value="1 Gbps">1 Gbps - Paket Ultimate</option>
              </select>
              {errors.speed && (
                <p className="text-red-500 text-sm mt-1 flex items-center">
                  <Icon name="fas fa-exclamation-circle" className="w-4 h-4 mr-1" />
                  {errors.speed}
                </p>
              )}
            </div>

            {/* Harga */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                <Icon name="fas fa-money-bill" className="w-4 h-4 mr-2 inline" />
                Harga (Rp) *
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400">Rp</span>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  className={`w-full pl-12 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white transition-colors ${
                    errors.price ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0"
                  min="0"
                  disabled={loading}
                />
              </div>
              {errors.price && (
                <p className="text-red-500 text-sm mt-1 flex items-center">
                  <Icon name="fas fa-exclamation-circle" className="w-4 h-4 mr-1" />
                  {errors.price}
                </p>
              )}
            </div>

            {/* Nomor Telepon */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                <Icon name="fas fa-phone" className="w-4 h-4 mr-2 inline" />
                Nomor Telepon *
              </label>
              <input
                type="tel"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white transition-colors ${
                  errors.phoneNumber ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                }`}
                placeholder="08xxxxxxxxxx"
                disabled={loading}
              />
              {errors.phoneNumber && (
                <p className="text-red-500 text-sm mt-1 flex items-center">
                  <Icon name="fas fa-exclamation-circle" className="w-4 h-4 mr-1" />
                  {errors.phoneNumber}
                </p>
              )}
            </div>

            {/* NPWP */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                <Icon name="fas fa-file-invoice" className="w-4 h-4 mr-2 inline" />
                NPWP
                <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">(Opsional)</span>
              </label>
              <input
                type="text"
                name="taxId"
                value={formData.taxId}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white transition-colors"
                placeholder="xx.xxx.xxx.x-xxx.xxx"
                disabled={loading}
              />
            </div>

            {/* Topologi */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                <Icon name="fas fa-network-wired" className="w-4 h-4 mr-2 inline" />
                Topologi
                <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">(Opsional)</span>
              </label>
              <select
                name="topology"
                value={formData.topology}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white transition-colors"
                disabled={loading}
              >
                <option value="">Pilih topologi jaringan</option>
                <option value="Fiber Optic">🌐 Fiber Optic</option>
                <option value="Wireless">📡 Wireless</option>
                <option value="Cable">🔌 Cable</option>
                <option value="DSL">📞 DSL</option>
              </select>
            </div>

            {/* Alamat */}
            <div className="md:col-span-2 space-y-2">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                <Icon name="fas fa-map-marker-alt" className="w-4 h-4 mr-2 inline" />
                Alamat Lengkap *
              </label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                rows={4}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white resize-none transition-colors ${
                  errors.address ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                }`}
                placeholder="Masukkan alamat lengkap customer (jalan, nomor, RT/RW, kelurahan, kecamatan, kota, kode pos)"
                disabled={loading}
              />
              {errors.address && (
                <p className="text-red-500 text-sm mt-1 flex items-center">
                  <Icon name="fas fa-exclamation-circle" className="w-4 h-4 mr-1" />
                  {errors.address}
                </p>
              )}
            </div>

            {/* Keterangan */}
            <div className="md:col-span-2 space-y-2">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                <Icon name="fas fa-sticky-note" className="w-4 h-4 mr-2 inline" />
                Keterangan Tambahan
                <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">(Opsional)</span>
              </label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white resize-none transition-colors"
                placeholder={customer ? "Perbarui catatan atau informasi tambahan..." : "Catatan khusus, permintaan customer, atau informasi tambahan lainnya..."}
                disabled={loading}
              />
            </div>

            {/* Info tambahan untuk mode edit */}
            {customer && (
              <div className="md:col-span-2">
                <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <Icon name="fas fa-info-circle" className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="text-sm font-semibold text-amber-800 dark:text-amber-200 mb-2">
                        Informasi Customer
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="text-amber-700 dark:text-amber-300 font-medium">Dibuat:</span>
                          <span className="ml-2 text-amber-600 dark:text-amber-400">
                            {customer.createdAt ? new Date(customer.createdAt).toLocaleDateString('id-ID', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            }) : 'Tidak tersedia'}
                          </span>
                        </div>
                        <div>
                          <span className="text-amber-700 dark:text-amber-300 font-medium">Terakhir diupdate:</span>
                          <span className="ml-2 text-amber-600 dark:text-amber-400">
                            {customer.updatedAt ? new Date(customer.updatedAt).toLocaleDateString('id-ID', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            }) : 'Tidak tersedia'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row justify-end gap-3 mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
            disabled={loading}
          >
            <Icon name="fas fa-times" className="w-4 h-4 mr-2" />
            Batal
          </button>
          <button
            type="submit"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors flex items-center justify-center gap-2 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading}
          >
            {loading && <Icon name="fas fa-spinner" className="w-4 h-4 animate-spin" />}
            <Icon name={customer ? "fas fa-save" : "fas fa-plus"} className="w-4 h-4" />
            {customer ? 'Simpan Perubahan' : 'Tambah Customer'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CustomerForm;