import { Customer } from '../types';

/**
 * Interface untuk data customer baru
 */
export interface CreateCustomerData {
  customerNumber: string;
  name: string;
  subscriptionDate: Date;
  speed: string;
  price: number;
  taxId?: string;
  phoneNumber: string;
  address: string;
  topology?: string;
  notes?: string;
}

/**
 * Interface untuk update customer
 */
export interface UpdateCustomerData {
  customerNumber?: string;
  name?: string;
  subscriptionDate?: Date;
  speed?: string;
  price?: number;
  taxId?: string;
  phoneNumber?: string;
  address?: string;
  topology?: string;
  notes?: string;
}

/**
 * Service untuk mengelola operasi CRUD customer
 */
export class CustomerService {
  private static baseUrl = 'http://localhost:3001/api/customers';

  /**
   * Mendapatkan semua customers
   */
  static async getAllCustomers(): Promise<Customer[]> {
    console.log('🔍 CustomerService: Memulai proses getAllCustomers');
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(this.baseUrl, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch customers');
      }

      const data = await response.json();
      console.log('✅ CustomerService: Berhasil mendapatkan', data.length, 'customer');
      return data;
    } catch (error) {
      console.error('❌ CustomerService: Error saat getAllCustomers:', error);
      throw error;
    }
  }

  /**
   * Mendapatkan customer berdasarkan ID
   */
  static async getCustomerById(id: string): Promise<Customer> {
    console.log('🔍 CustomerService: Memulai proses getCustomerById untuk ID:', id);
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${this.baseUrl}/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch customer');
      }

      const data = await response.json();
      console.log('✅ CustomerService: Berhasil mendapatkan customer:', data.name);
      return data;
    } catch (error) {
      console.error('❌ CustomerService: Error saat getCustomerById:', error);
      throw error;
    }
  }

  /**
   * Membuat customer baru
   */
  static async createCustomer(data: CreateCustomerData): Promise<Customer> {
    console.log('🔍 CustomerService: Memulai proses createCustomer untuk:', data.name);
    console.log('📝 CustomerService: Data customer baru:', { 
      customerNumber: data.customerNumber, 
      name: data.name, 
      speed: data.speed, 
      price: data.price 
    });
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create customer');
      }

      const result = await response.json();
      console.log('✅ CustomerService: Berhasil membuat customer baru dengan ID:', result.id);
      return result;
    } catch (error) {
      console.error('❌ CustomerService: Error saat createCustomer:', error);
      throw error;
    }
  }

  /**
   * Update customer
   */
  static async updateCustomer(id: string, data: UpdateCustomerData): Promise<Customer> {
    console.log('🔍 CustomerService: Memulai proses updateCustomer untuk ID:', id);
    console.log('📝 CustomerService: Data update customer lengkap:', data);
    
    try {
      console.log('🔑 CustomerService: Mengambil auth token dari localStorage');
      const token = localStorage.getItem('authToken');
      
      if (!token) {
        console.log('❌ CustomerService: Auth token tidak ditemukan');
        throw new Error('Auth token tidak ditemukan');
      }
      
      console.log('🌐 CustomerService: Menyiapkan HTTP PUT request ke:', `${this.baseUrl}/${id}`);
      console.log('📤 CustomerService: Request body:', JSON.stringify(data, null, 2));
      
      const response = await fetch(`${this.baseUrl}/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      console.log('📥 CustomerService: Mendapat response dengan status:', response.status, response.statusText);

      if (!response.ok) {
        console.log('❌ CustomerService: Response tidak OK, parsing error message');
        const error = await response.json();
        console.log('❌ CustomerService: Error dari server:', error);
        throw new Error(error.error || 'Failed to update customer');
      }
      
      console.log('✅ CustomerService: Response OK, parsing result');
      const result = await response.json();
      console.log('✅ CustomerService: Berhasil update customer:', {
        id: result.id,
        name: result.name,
        customerNumber: result.customerNumber,
        updatedAt: result.updatedAt
      });
      
      return result;
    } catch (error) {
      console.error('❌ CustomerService: Error saat updateCustomer:', error);
      console.log('❌ CustomerService: Error type:', typeof error);
      console.log('❌ CustomerService: Error message:', error instanceof Error ? error.message : 'Unknown error');
      throw error;
    }
  }

  /**
   * Hapus customer
   */
  static async deleteCustomer(id: string): Promise<void> {
    console.log('🔍 CustomerService: Memulai proses deleteCustomer untuk ID:', id);
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${this.baseUrl}/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete customer');
      }
      console.log('✅ CustomerService: Berhasil menghapus customer dengan ID:', id);
    } catch (error) {
      console.error('❌ CustomerService: Error saat deleteCustomer:', error);
      throw error;
    }
  }

  /**
   * Validasi nomor customer unik
   */
  static async validateCustomerNumber(customerNumber: string, excludeId?: string): Promise<boolean> {
    console.log('🔍 CustomerService: Memulai validasi nomor customer:', customerNumber);
    try {
      const customers = await this.getAllCustomers();
      const existingCustomer = customers.find(customer => 
        customer.customerNumber === customerNumber && customer.id !== excludeId
      );
      const isValid = !existingCustomer;
      console.log(isValid ? '✅' : '❌', 'CustomerService: Validasi nomor customer', customerNumber, isValid ? 'valid' : 'sudah digunakan');
      return isValid;
    } catch (error) {
      console.error('❌ CustomerService: Error saat validasi nomor customer:', error);
      return false;
    }
  }
}