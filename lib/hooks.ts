import { useState, useEffect, useCallback } from 'react';
import { customerApi, ticketApi } from './api';
import type { Customer, Ticket, HistoryType } from '../types';

/**
 * Hook untuk mengelola data customers
 */
export function useCustomers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Memuat semua customers dari database
   */
  const loadCustomers = useCallback(async () => {
    console.log('loadCustomers');
    try {
      setLoading(true);
      setError(null);
      const data = await customerApi.getAll();
      setCustomers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data customer');
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Membuat customer baru
   */
  const createCustomer = useCallback(async (data: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>) => {
    console.log('createCustomer', data);
    try {
      setError(null);
      const newCustomer = await customerApi.create(data);
      setCustomers(prev => [...prev, newCustomer]);
      return newCustomer;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Gagal membuat customer';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, []);

  /**
   * Update customer
   */
  const updateCustomer = useCallback(async (id: string, data: Partial<Customer>) => {
    console.log('updateCustomer', id, data);
    try {
      setError(null);
      const updatedCustomer = await customerApi.update(id, data);
      setCustomers(prev => prev.map(customer => 
        customer.id === id ? updatedCustomer : customer
      ));
      return updatedCustomer;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Gagal mengupdate customer';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, []);

  /**
   * Hapus customer
   */
  const deleteCustomer = useCallback(async (id: string) => {
    console.log('deleteCustomer', id);
    try {
      setError(null);
      await customerApi.delete(id);
      setCustomers(prev => prev.filter(customer => customer.id !== id));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Gagal menghapus customer';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, []);

  /**
   * Cari customer berdasarkan nomor
   */
  const getCustomerByNumber = useCallback(async (customerNumber: string) => {
    console.log('getCustomerByNumber', customerNumber);
    try {
      setError(null);
      const customers = await customerApi.getAll();
      const customer = customers.find(c => c.customerNumber === customerNumber);
      if (!customer) throw new Error('Customer tidak ditemukan');
      return customer;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Customer tidak ditemukan';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, []);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  return {
    customers,
    loading,
    error,
    loadCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    getCustomerByNumber
  };
}

/**
 * Hook untuk mengelola data tickets
 */
export function useTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Memuat semua tickets dari database
   */
  const loadTickets = useCallback(async () => {
    console.log('loadTickets');
    try {
      setLoading(true);
      setError(null);
      const data = await ticketApi.getAll();
      
      // Transform data untuk menambahkan customerName dari relasi customer
      const transformedTickets = data.map((ticket: any) => ({
        ...ticket,
        customerName: ticket.customer?.name || 'Unknown Customer',
        createdAt: ticket.createdAt,
        updatedAt: ticket.updatedAt
      }));
      
      setTickets(transformedTickets);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data tiket');
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Membuat ticket baru
   */
  const createTicket = useCallback(async (data: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt' | 'customer' | 'history' | 'resolution'>) => {
    console.log('createTicket', data);
    try {
      setError(null);
      const newTicket: any = await ticketApi.create(data);
      
      // Transform data untuk menambahkan customerName
      const transformedTicket = {
        ...newTicket,
        customerName: newTicket.customer?.name || 'Unknown Customer'
      };
      
      setTickets(prev => [transformedTicket, ...prev]);
      return transformedTicket;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Gagal membuat tiket';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, []);

  /**
   * Update ticket
   */
  const updateTicket = useCallback(async (id: string, data: Partial<Ticket>) => {
    try {
      setError(null);
      const updatedTicket: any = await ticketApi.update(id, data);
      
      // Transform data untuk menambahkan customerName
      const transformedTicket = {
        ...updatedTicket,
        customerName: updatedTicket.customer?.name || 'Unknown Customer'
      };
      
      setTickets(prev => prev.map(ticket => 
        ticket.id === id ? transformedTicket : ticket
      ));
      return transformedTicket;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Gagal mengupdate tiket';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, []);

  /**
   * Hapus ticket
   */
  const deleteTicket = useCallback(async (id: string) => {
    console.log('deleteTicket', id);
    try {
      setError(null);
      await ticketApi.delete(id);
      setTickets(prev => prev.filter(ticket => ticket.id !== id));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Gagal menghapus tiket';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, []);

  /**
   * Tutup ticket dengan resolusi
   */
  const closeTicket = useCallback(async (id: string, resolutionData: { solution: string; closedBy: string }) => {
    console.log('closeTicket', id, resolutionData);
    try {
      setError(null);
      await ticketApi.addResolution(id, resolutionData);
      const closedTicket: any = await ticketApi.getById(id);
      
      // Transform data untuk menambahkan customerName
      const transformedTicket = {
        ...closedTicket,
        customerName: closedTicket.customer?.name || 'Unknown Customer'
      };
      
      setTickets(prev => prev.map(ticket => 
        ticket.id === id ? transformedTicket : ticket
      ));
      return transformedTicket;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Gagal menutup tiket';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, []);

  /**
   * Tambah history ke ticket
   */
  const addTicketHistory = useCallback(async (ticketId: string, historyData: { changedBy: string; type: HistoryType; content: string }) => {
    console.log('addTicketHistory', ticketId, historyData);
    try {
      setError(null);
      await ticketApi.addHistory(ticketId, historyData);
      // Reload tickets untuk mendapatkan history terbaru
      await loadTickets();
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Gagal menambah history tiket';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [loadTickets]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  return {
    tickets,
    loading,
    error,
    loadTickets,
    createTicket,
    updateTicket,
    deleteTicket,
    closeTicket,
    addTicketHistory
  };
}

/**
 * Hook untuk mengelola single ticket dengan detail lengkap
 */
export function useTicket(ticketId: string | null) {
  console.log('useTicket', ticketId);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Memuat detail ticket
   */
  const loadTicket = useCallback(async (id: string) => {
    console.log('loadTicket', id);
    try {
      setLoading(true);
      setError(null);
      const data: any = await ticketApi.getById(id);
      
      // Transform data untuk menambahkan customerName
      const transformedTicket = {
        ...data,
        customerName: data.customer?.name || 'Unknown Customer'
      };
      
      setTicket(transformedTicket);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat detail tiket');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (ticketId) {
      loadTicket(ticketId);
    } else {
      setTicket(null);
    }
  }, [ticketId, loadTicket]);

  /**
   * Tambah history ke ticket dan reload
   */
  const addHistory = useCallback(async (historyData: { changedBy: string; type: HistoryType; content: string }) => {
    if (!ticketId) throw new Error('Ticket ID tidak tersedia');
    
    console.log('addHistory to ticket', ticketId, historyData);
    try {
      setError(null);
      await ticketApi.addHistory(ticketId, historyData);
      // Reload ticket untuk mendapatkan history terbaru
      await loadTicket(ticketId);
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Gagal menambah history tiket';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [ticketId, loadTicket]);

  return {
    ticket,
    loading,
    error,
    loadTicket,
    addHistory
  };
}