import { prisma } from './database';
import { CreateCustomerSchema, UpdateCustomerSchema } from './validations';
import type { Customer } from '@prisma/client';

/**
 * Service untuk operasi database pelanggan
 */
export class CustomerService {
  /**
   * Mendapatkan semua pelanggan dengan statistik tiket
   */
  static async getAllCustomers(): Promise<Customer[]> {
    console.log('getAllCustomers');
    try {
      const customers = await prisma.customer.findMany({
        include: {
          tickets: {
            select: {
              id: true,
              status: true
            }
          }
        },
        orderBy: {
          name: 'asc'
        }
      });
      
      return customers.map(customer => ({
        ...customer,
        totalTickets: customer.tickets.length,
        openTickets: customer.tickets.filter(t => t.status === 'Open' || t.status === 'In Progress').length
      }));
    } catch (error) {
      console.error('Error fetching customers:', error);
      throw new Error('Gagal mengambil data pelanggan');
    }
  }

  /**
   * Mendapatkan pelanggan berdasarkan nomor pelanggan
   */
  static async getCustomerByNumber(customerNumber: string): Promise<Customer | null> {
    console.log('getCustomerByNumber', customerNumber);
    try {
      return await prisma.customer.findUnique({
        where: { customerNumber },
        include: {
          tickets: {
            include: {
              histories: true,
              resolution: true
            },
            orderBy: {
              createdAt: 'desc'
            }
          }
        }
      });
    } catch (error) {
      console.error('Error fetching customer:', error);
      throw new Error('Gagal mengambil data pelanggan');
    }
  }

  /**
   * Membuat pelanggan baru
   */
  static async createCustomer(data: unknown): Promise<Customer> {
    console.log('createCustomer', data);
    try {
      const validatedData = CreateCustomerSchema.parse(data);
      
      return await prisma.customer.create({
        data: validatedData
      });
    } catch (error) {
      console.error('Error creating customer:', error);
      throw new Error('Gagal membuat pelanggan baru');
    }
  }

  /**
   * Update data pelanggan
   */
  static async updateCustomer(customerNumber: string, data: unknown): Promise<Customer> {
    console.log('updateCustomer', customerNumber, data);
    try {
      const validatedData = UpdateCustomerSchema.parse(data);
      
      return await prisma.customer.update({
        where: { customerNumber },
        data: validatedData
      });
    } catch (error) {
      console.error('Error updating customer:', error);
      throw new Error('Gagal mengupdate data pelanggan');
    }
  }

  /**
   * Hapus pelanggan
   */
  static async deleteCustomer(customerNumber: string): Promise<void> {
    console.log('deleteCustomer', customerNumber);
    try {
      await prisma.customer.delete({
        where: { customerNumber }
      });
    } catch (error) {
      console.error('Error deleting customer:', error);
      throw new Error('Gagal menghapus pelanggan');
    }
  }
}

import { CreateTicketSchema, UpdateTicketSchema, CreateTicketHistorySchema, CreateTicketResolutionSchema } from './validations';
import type { Ticket, TicketHistory, TicketResolution } from '@prisma/client';

/**
 * Service untuk operasi database tiket
 */
export class TicketService {
  /**
   * Mendapatkan semua tiket dengan relasi
   */
  static async getAllTickets(): Promise<Ticket[]> {
    console.log('getAllTickets');
    try {
      return await prisma.ticket.findMany({
        include: {
          customer: true,
          histories: {
            orderBy: {
              timestamp: 'asc'
            }
          },
          resolution: true
        },
        orderBy: {
          createdAt: 'desc'
        }
      });
    } catch (error) {
      console.error('Error fetching tickets:', error);
      throw new Error('Gagal mengambil data tiket');
    }
  }

  /**
   * Mendapatkan tiket berdasarkan ID
   */
  static async getTicketById(id: string): Promise<Ticket | null> {
    console.log('getTicketById', id);
    try {
      return await prisma.ticket.findUnique({
        where: { id },
        include: {
          customer: true,
          histories: {
            orderBy: {
              timestamp: 'asc'
            }
          },
          resolution: true
        }
      });
    } catch (error) {
      console.error('Error fetching ticket:', error);
      throw new Error('Gagal mengambil data tiket');
    }
  }

  /**
   * Membuat tiket baru
   */
  static async createTicket(data: unknown): Promise<Ticket> {
    console.log('createTicket', data);
    try {
      const validatedData = CreateTicketSchema.parse(data);
      
      // Cari customer berdasarkan customerNumber
      const customer = await prisma.customer.findUnique({
        where: { customerNumber: validatedData.customerNumber }
      });
      
      if (!customer) {
        throw new Error('Customer tidak ditemukan');
      }
      
      return await prisma.ticket.create({
        data: {
          ticketNumber: validatedData.ticketNumber,
          customerId: customer.id,
          issueDescription: validatedData.issueDescription,
          priority: validatedData.priority,
          status: validatedData.status,
          category: validatedData.category,
          histories: {
            create: {
              timestamp: new Date(),
              changedBy: 'System',
              type: 'LOG',
              content: 'Tiket dibuat'
            }
          }
        },
        include: {
          customer: true,
          histories: true,
          resolution: true
        }
      });
    } catch (error) {
      console.error('Error creating ticket:', error);
      throw new Error('Gagal membuat tiket baru');
    }
  }

  /**
   * Update tiket
   */
  static async updateTicket(id: string, data: unknown): Promise<Ticket> {
    console.log('updateTicket', id, data);
    try {
      const validatedData = UpdateTicketSchema.parse(data);
      
      return await prisma.ticket.update({
        where: { id },
        data: validatedData,
        include: {
          customer: true,
          histories: true,
          resolution: true
        }
      });
    } catch (error) {
      console.error('Error updating ticket:', error);
      throw new Error('Gagal mengupdate tiket');
    }
  }

  /**
   * Hapus tiket
   */
  static async deleteTicket(id: string): Promise<void> {
    console.log('deleteTicket', id);
    try {
      await prisma.ticket.delete({
        where: { id }
      });
    } catch (error) {
      console.error('Error deleting ticket:', error);
      throw new Error('Gagal menghapus tiket');
    }
  }

  /**
   * Tambah history ke tiket
   */
  static async addTicketHistory(ticketId: string, data: unknown): Promise<TicketHistory> {
    console.log('addTicketHistory', ticketId, data);
    try {
      const validatedData = CreateTicketHistorySchema.parse(data);
      
      return await prisma.ticketHistory.create({
        data: {
          ticketId,
          timestamp: new Date(),
          changedBy: validatedData.changedBy,
          type: validatedData.type,
          content: validatedData.content
        }
      });
    } catch (error) {
      console.error('Error adding ticket history:', error);
      throw new Error('Gagal menambah riwayat tiket');
    }
  }

  /**
   * Tutup tiket dengan resolusi
   */
  static async closeTicket(ticketId: string, resolutionData: unknown): Promise<Ticket> {
    console.log('closeTicket', ticketId, resolutionData);
    try {
      const validatedResolution = CreateTicketResolutionSchema.parse(resolutionData);
      
      return await prisma.ticket.update({
        where: { id: ticketId },
        data: {
          status: 'CLOSED',
          resolution: {
            create: {
              solution: validatedResolution.solution,
              closedBy: validatedResolution.closedBy,
              closedAt: new Date()
            }
          },
          histories: {
            create: {
              timestamp: new Date(),
              changedBy: validatedResolution.closedBy,
              type: 'LOG',
              content: 'Tiket ditutup'
            }
          }
        },
        include: {
          customer: true,
          histories: true,
          resolution: true
        }
      });
    } catch (error) {
      console.error('Error closing ticket:', error);
      throw new Error('Gagal menutup tiket');
    }
  }
}