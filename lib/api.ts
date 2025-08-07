import { Customer, Ticket, TicketHistory, TicketResolution } from '../types';

const API_BASE_URL = 'http://localhost:3001/api';

/**
 * Utility function untuk mendapatkan headers dengan Authorization token
 */
function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('authToken');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  return headers;
}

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
    const response = await fetch(`${API_BASE_URL}/customers`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<Customer[]>(response);
  },

  /**
   * Mendapatkan customer berdasarkan ID
   */
  async getById(id: string): Promise<Customer> {
    const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<Customer>(response);
  },

  /**
   * Membuat customer baru
   */
  async create(customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>): Promise<Customer> {
    const response = await fetch(`${API_BASE_URL}/customers`, {
      method: 'POST',
      headers: getAuthHeaders(),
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
      headers: getAuthHeaders(),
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
      headers: getAuthHeaders(),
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
    const response = await fetch(`${API_BASE_URL}/tickets`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<Ticket[]>(response);
  },

  /**
   * Mendapatkan ticket berdasarkan ID
   */
  async getById(id: string): Promise<Ticket> {
    const response = await fetch(`${API_BASE_URL}/tickets/${id}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<Ticket>(response);
  },

  /**
   * Membuat ticket baru
   */
  async create(ticket: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt' | 'customer' | 'history' | 'resolution'>): Promise<Ticket> {
    const response = await fetch(`${API_BASE_URL}/tickets`, {
      method: 'POST',
      headers: getAuthHeaders(),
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
      headers: getAuthHeaders(),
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
      headers: getAuthHeaders(),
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
      headers: getAuthHeaders(),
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
      headers: getAuthHeaders(),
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
    const response = await fetch(`${API_BASE_URL}/health`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<{ status: string; message: string }>(response);
  },
};