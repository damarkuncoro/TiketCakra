import { Customer, Ticket, TicketHistory, TicketResolution } from '../types';

const API_BASE_URL = 'http://localhost:3001/api';

/**
 * Utility function untuk mendapatkan headers dasar
 */
function getHeaders(): HeadersInit {
  console.log('getHeaders');
  const token = localStorage.getItem('authToken');
  console.log('token', token);
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };
  
  // Hanya tambahkan Authorization header jika token ada dan bukan null
  if (token && token !== 'null') {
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
    console.log('getAll customers');
    const response = await fetch(`${API_BASE_URL}/customers`, {
      headers: getHeaders(),
    });
    return handleResponse<Customer[]>(response);
  },

  /**
   * Mendapatkan customer berdasarkan ID
   */
  async getById(id: string): Promise<Customer> {
    console.log('get customer by id');
    const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
      headers: getHeaders(),
    });
    return handleResponse<Customer>(response);
  },

  /**
   * Membuat customer baru
   */
  async create(customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>): Promise<Customer> {
    console.log('create customer');
    const response = await fetch(`${API_BASE_URL}/customers`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(customer),
    });
    return handleResponse<Customer>(response);
  },

  /**
   * Update customer
   */
  async update(id: string, customer: Partial<Customer>): Promise<Customer> {
    console.log('update customer');
    const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(customer),
    });
    return handleResponse<Customer>(response);
  },

  /**
   * Hapus customer
   */
  async delete(id: string): Promise<void> {
    console.log('delete customer');
    const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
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
    console.log('getAll tickets');
    const response = await fetch(`${API_BASE_URL}/tickets`, {
      headers: getHeaders(),
    });
    return handleResponse<Ticket[]>(response);
  },

  /**
   * Mendapatkan ticket berdasarkan ID
   */
  async getById(id: string): Promise<Ticket> {
    console.log('get ticket by id');
    
    const response = await fetch(`${API_BASE_URL}/tickets/${id}`, {
      headers: getHeaders(),
    });
    return handleResponse<Ticket>(response);
  },

  /**
   * Membuat ticket baru
   */
  async create(ticket: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt' | 'customer' | 'history' | 'resolution'>): Promise<Ticket> {
    console.log('create ticket');
    const response = await fetch(`${API_BASE_URL}/tickets`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(ticket),
    });
    return handleResponse<Ticket>(response);
  },

  /**
   * Update ticket
   */
  async update(id: string, ticket: Partial<Ticket>): Promise<Ticket> {
    console.log('update ticket');
    const response = await fetch(`${API_BASE_URL}/tickets/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(ticket),
    });
    return handleResponse<Ticket>(response);
  },

  /**
   * Menambah history ke ticket
   */
  async addHistory(ticketId: string, history: Omit<TicketHistory, 'id' | 'ticketId' | 'timestamp'>): Promise<TicketHistory> {
    console.log('add history to ticket');
    const response = await fetch(`${API_BASE_URL}/tickets/${ticketId}/history`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(history),
    });
    return handleResponse<TicketHistory>(response);
  },

  /**
   * Menambah resolusi ke ticket
   */
  async addResolution(ticketId: string, resolution: Omit<TicketResolution, 'id' | 'ticketId' | 'closedAt'>): Promise<TicketResolution> {
    console.log('add resolution to ticket');
    const response = await fetch(`${API_BASE_URL}/tickets/${ticketId}/resolution`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(resolution),
    });
    return handleResponse<TicketResolution>(response);
  },

  /**
   * Hapus ticket
   */
  async delete(id: string): Promise<void> {
    console.log('delete ticket');
    const response = await fetch(`${API_BASE_URL}/tickets/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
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
      headers: getHeaders(),
    });
    return handleResponse<{ status: string; message: string }>(response);
  },
};