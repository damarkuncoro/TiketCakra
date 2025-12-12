import { useState, useEffect, useCallback } from 'react';
import { Customer } from '../types';
import { CustomerService, CreateCustomerData, UpdateCustomerData } from '../services/customerService';

/**
 * Interface untuk state customers
 */
interface UseCustomersState {
  customers: Customer[];
  loading: boolean;
  error: string | null;
  creating: boolean;
  updating: boolean;
  deleting: boolean;
}

/**
 * Hook untuk mengelola operasi CRUD customers
 */
export const useCustomers = () => {
  const [state, setState] = useState<UseCustomersState>({
    customers: [],
    loading: false,
    error: null,
    creating: false,
    updating: false,
    deleting: false,
  });

  /**
   * Memuat semua customers
   */
  const loadCustomers = useCallback(async () => {
    console.log('🔄 useCustomers: Memulai loadCustomers');
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const customers = await CustomerService.getAllCustomers();
      setState(prev => ({ ...prev, customers, loading: false }));
      console.log('✅ useCustomers: Berhasil load', customers.length, 'customers');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load customers';
      console.error('❌ useCustomers: Error saat loadCustomers:', errorMessage);
      setState(prev => ({ 
        ...prev, 
        loading: false, 
        error: errorMessage 
      }));
    }
    console.log('🏁 useCustomers: Selesai loadCustomers');
  }, []);

  /**
   * Membuat customer baru
   */
  const createCustomer = useCallback(async (data: CreateCustomerData): Promise<Customer | null> => {
    console.log('🔄 useCustomers: Memulai createCustomer untuk:', data.name);
    setState(prev => ({ ...prev, creating: true, error: null }));
    try {
      const newCustomer = await CustomerService.createCustomer(data);
      setState(prev => ({ 
        ...prev, 
        customers: [newCustomer, ...prev.customers],
        creating: false 
      }));
      console.log('✅ useCustomers: Berhasil create customer:', newCustomer.name, 'dengan ID:', newCustomer.id);
      return newCustomer;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create customer';
      console.error('❌ useCustomers: Error saat createCustomer:', errorMessage);
      setState(prev => ({ 
        ...prev, 
        creating: false, 
        error: errorMessage 
      }));
      return null;
    } finally {
      console.log('🏁 useCustomers: Selesai createCustomer');
    }
  }, []);

  /**
   * Update customer
   */
  const updateCustomer = useCallback(async (id: string, data: UpdateCustomerData): Promise<Customer | null> => {
    console.log('🔄 useCustomers: Memulai updateCustomer untuk ID:', id);
    console.log('📝 useCustomers: Data yang akan diupdate:', data);
    
    console.log('🔄 useCustomers: Mengubah state menjadi updating = true');
    setState(prev => ({ ...prev, updating: true, error: null }));
    
    try {
      console.log('📤 useCustomers: Memanggil CustomerService.updateCustomer');
      const updatedCustomer = await CustomerService.updateCustomer(id, data);
      
      console.log('✅ useCustomers: Mendapat response dari CustomerService:', {
        id: updatedCustomer.id,
        name: updatedCustomer.name,
        customerNumber: updatedCustomer.customerNumber
      });
      
      console.log('🔄 useCustomers: Mengupdate state customers dengan data terbaru');
      setState(prev => ({ 
        ...prev, 
        customers: prev.customers.map(customer => {
          if (customer.id === id) {
            console.log('🔄 useCustomers: Mengganti customer lama dengan yang baru:', {
              old: { id: customer.id, name: customer.name },
              new: { id: updatedCustomer.id, name: updatedCustomer.name }
            });
            return updatedCustomer;
          }
          return customer;
        }),
        updating: false 
      }));
      
      console.log('✅ useCustomers: Berhasil update customer:', updatedCustomer.name);
      return updatedCustomer;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update customer';
      console.error('❌ useCustomers: Error saat updateCustomer:', errorMessage);
      
      console.log('🔄 useCustomers: Mengubah state error dan updating = false');
      setState(prev => ({ 
        ...prev, 
        updating: false, 
        error: errorMessage 
      }));
      return null;
    } finally {
      console.log('🏁 useCustomers: Selesai updateCustomer');
    }
  }, []);

  /**
   * Hapus customer
   */
  const deleteCustomer = useCallback(async (id: string): Promise<boolean> => {
    console.log('🔄 useCustomers: Memulai deleteCustomer untuk ID:', id);
    const customerToDelete = state.customers.find(c => c.id === id);
    console.log('📝 useCustomers: Customer yang akan dihapus:', customerToDelete?.name);
    setState(prev => ({ ...prev, deleting: true, error: null }));
    try {
      await CustomerService.deleteCustomer(id);
      setState(prev => ({ 
        ...prev, 
        customers: prev.customers.filter(customer => customer.id !== id),
        deleting: false 
      }));
      console.log('✅ useCustomers: Berhasil delete customer dengan ID:', id);
      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete customer';
      console.error('❌ useCustomers: Error saat deleteCustomer:', errorMessage);
      setState(prev => ({ 
        ...prev, 
        deleting: false, 
        error: errorMessage 
      }));
      return false;
    } finally {
      console.log('🏁 useCustomers: Selesai deleteCustomer');
    }
  }, [state.customers]);

  /**
   * Mendapatkan customer berdasarkan ID
   */
  const getCustomerById = useCallback((id: string): Customer | undefined => {
    return state.customers.find(customer => customer.id === id);
  }, [state.customers]);

  /**
   * Validasi nomor customer
   */
  const validateCustomerNumber = useCallback(async (customerNumber: string, excludeId?: string): Promise<boolean> => {
    console.log('🔄 useCustomers: Memulai validateCustomerNumber untuk:', customerNumber);
    try {
      const isValid = await CustomerService.validateCustomerNumber(customerNumber, excludeId);
      console.log('✅ useCustomers: Hasil validasi nomor customer:', customerNumber, isValid ? 'valid' : 'tidak valid');
      return isValid;
    } catch (error) {
      console.error('❌ useCustomers: Error saat validateCustomerNumber:', error);
      return false;
    }
  }, []);

  /**
   * Clear error
   */
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  /**
   * Refresh customers
   */
  const refreshCustomers = useCallback(() => {
    loadCustomers();
  }, [loadCustomers]);

  // Load customers on mount
  useEffect(() => {
    console.log('🚀 useCustomers: Hook dimount, memulai load customers');
    loadCustomers();
  }, [loadCustomers]);

  return {
    // State
    customers: state.customers,
    loading: state.loading,
    error: state.error,
    creating: state.creating,
    updating: state.updating,
    deleting: state.deleting,
    
    // Actions
    createCustomer,
    updateCustomer,
    deleteCustomer,
    getCustomerById,
    validateCustomerNumber,
    clearError,
    refreshCustomers,
    loadCustomers,
  };
};