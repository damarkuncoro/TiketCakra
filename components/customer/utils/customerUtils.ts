/**
 * Utility functions untuk customer
 * Mengikuti prinsip DRY dengan mengumpulkan fungsi-fungsi yang sering digunakan
 */

/**
 * Format currency ke format Rupiah
 */
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
};

/**
 * Format date ke format Indonesia
 */
export const formatDate = (date: string | Date): string => {
  const dateObj = date instanceof Date ? date : new Date(date);
  return dateObj.toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

/**
 * Filter customers berdasarkan search term
 */
export const filterCustomers = (customers: any[], searchTerm: string) => {
  if (!searchTerm) return customers;
  
  const term = searchTerm.toLowerCase();
  return customers.filter(customer =>
    customer.name.toLowerCase().includes(term) ||
    customer.customerNumber.toLowerCase().includes(term) ||
    customer.phoneNumber.includes(searchTerm) ||
    customer.address.toLowerCase().includes(term)
  );
};

/**
 * Generate customer number otomatis
 */
export const generateCustomerNumber = (): string => {
  const timestamp = Date.now().toString();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `CUS-${timestamp.slice(-6)}-${random}`;
};

/**
 * Validate customer form data
 */
export const validateCustomerForm = (data: any, isEdit: boolean = false) => {
  const errors: Record<string, string> = {};

  // Untuk edit customer, customerNumber tidak perlu divalidasi karena sudah ada dan tidak berubah
  if (!isEdit && !data.customerNumber?.trim()) {
    errors.customerNumber = 'Nomor customer wajib diisi';
  }

  if (!data.name?.trim()) {
    errors.name = 'Nama customer wajib diisi';
  }

  if (!data.subscriptionDate) {
    errors.subscriptionDate = 'Tanggal berlangganan wajib diisi';
  }

  if (!data.speed?.trim()) {
    errors.speed = 'Kecepatan wajib dipilih';
  }

  if (!data.price || data.price <= 0) {
    errors.price = 'Harga wajib diisi dan harus lebih dari 0';
  }

  if (!data.phoneNumber?.trim()) {
    errors.phoneNumber = 'Nomor telepon wajib diisi';
  }

  if (!data.address?.trim()) {
    errors.address = 'Alamat wajib diisi';
  }

  return {
    errors,
    isValid: Object.keys(errors).length === 0
  };
};

/**
 * Get customer initials untuk avatar
 */
export const getCustomerInitials = (name: string): string => {
  return name
    .split(' ')
    .map(word => word.charAt(0))
    .join('')
    .toUpperCase()
    .substring(0, 2);
};

/**
 * Calculate total revenue dari array customers
 */
export const calculateTotalRevenue = (customers: any[]): number => {
  return customers.reduce((sum, customer) => sum + (customer.price || 0), 0);
};