import { Customer, Ticket, TicketHistory, TicketResolution } from '../types';

const API_BASE_URL = 'http://localhost:3001/api';

/**
 * Utility function untuk handle API responses
 */
async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Network error' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }
  return response.json();
}

/**
 * Customer API functions
 */
export const customerApi = {
  /**
   * Mendapatkan semua customers
   */
  async getAll(): Promise<Customer[]> {
    const response = await fetch(`${API_BASE_URL}/customers`);
    return handleResponse<Customer[]>(response);
  },

  /**
   * Mendapatkan customer berdasarkan ID
   */
  async getById(id: string): Promise<Customer> {
    const response = await fetch(`${API_BASE_URL}/customers/${id}`);
    return handleResponse<Customer>(response);
  },

  /**
   * Membuat customer baru
   */
  async create(customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>): Promise<Customer> {
    const response = await fetch(`${API_BASE_URL}/customers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(customer),
    });
    return handleResponse<Customer>(response);
  },

  /**
   * Update customer
   */
  async update(id: string, customer: Partial<Customer>): Promise<Customer> {
    const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(customer),
    });
    return handleResponse<Customer>(response);
  },

  /**
   * Hapus customer
   */
  async delete(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Network error' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }
  },
};

/**
 * Ticket API functions
 */
export const ticketApi = {
  /**
   * Mendapatkan semua tickets
   */
  async getAll(): Promise<Ticket[]> {
    const response = await fetch(`${API_BASE_URL}/tickets`);
    return handleResponse<Ticket[]>(response);
  },

  /**
   * Mendapatkan ticket berdasarkan ID
   */
  async getById(id: string): Promise<Ticket> {
    const response = await fetch(`${API_BASE_URL}/tickets/${id}`);
    return handleResponse<Ticket>(response);
  },

  /**
   * Membuat ticket baru
   */
  async create(ticket: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt' | 'customer' | 'history' | 'resolution'>): Promise<Ticket> {
    const response = await fetch(`${API_BASE_URL}/tickets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(ticket),
    });
    return handleResponse<Ticket>(response);
  },

  /**
   * Update ticket
   */
  async update(id: string, ticket: Partial<Ticket>): Promise<Ticket> {
    const response = await fetch(`${API_BASE_URL}/tickets/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(ticket),
    });
    return handleResponse<Ticket>(response);
  },

  /**
   * Menambah history ke ticket
   */
  async addHistory(ticketId: string, history: Omit<TicketHistory, 'id' | 'ticketId' | 'timestamp'>): Promise<TicketHistory> {
    const response = await fetch(`${API_BASE_URL}/tickets/${ticketId}/history`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(history),
    });
    return handleResponse<TicketHistory>(response);
  },

  /**
   * Menambah resolusi ke ticket
   */
  async addResolution(ticketId: string, resolution: Omit<TicketResolution, 'id' | 'ticketId' | 'closedAt'>): Promise<TicketResolution> {
    const response = await fetch(`${API_BASE_URL}/tickets/${ticketId}/resolution`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(resolution),
    });
    return handleResponse<TicketResolution>(response);
  },

  /**
   * Hapus ticket
   */
  async delete(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/tickets/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Network error' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }
  },
};

/**
 * Health check function
 */
export const healthApi = {
  /**
   * Cek status server
   */
  async check(): Promise<{ status: string; message: string }> {
    const response = await fetch(`${API_BASE_URL}/health`);
    return handleResponse<{ status: string; message: string }>(response);
  },
};