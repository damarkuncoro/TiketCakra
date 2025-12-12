import { Request, Response } from 'express';
import { CustomerRepository } from './repository';
import { createCustomerSchema, updateCustomerSchema } from './validation';
import { z } from 'zod';

/**
 * Controller untuk menangani operasi customer
 */
export class CustomerController {
  /**
   * Mendapatkan semua customers
   */
  static async getAllCustomers(req: Request, res: Response): Promise<void> {
    console.log('🎯 Controller: Memulai getAllCustomers');
    try {
      const customers = await CustomerRepository.findAll();
      console.log('✅ Controller: Berhasil get all customers, total:', customers.length);
      res.json(customers);
    } catch (error) {
      console.error('❌ Controller: Error saat getAllCustomers:', error);
      res.status(500).json({ 
        error: 'Internal server error',
        message: 'Gagal mengambil data customers'
      });
    }
  }

  /**
   * Mendapatkan customer berdasarkan ID
   */
  static async getCustomerById(req: Request, res: Response): Promise<void> {
    console.log('🎯 Controller: Memulai getCustomerById untuk ID:', req.params.id);
    try {
      const { id } = req.params;
      const customer = await CustomerRepository.findById(id);
      
      if (!customer) {
        console.log('❌ Controller: Customer tidak ditemukan dengan ID:', id);
        res.status(404).json({ 
          error: 'Customer not found',
          message: 'Customer dengan ID tersebut tidak ditemukan'
        });
        return;
      }
      
      console.log('✅ Controller: Berhasil get customer:', customer.name);
      res.json(customer);
    } catch (error) {
      console.error('❌ Controller: Error saat getCustomerById:', error);
      res.status(500).json({ 
        error: 'Internal server error',
        message: 'Gagal mengambil data customer'
      });
    }
  }

  /**
   * Membuat customer baru
   */
  static async createCustomer(req: Request, res: Response): Promise<void> {
    console.log('🎯 Controller: Memulai createCustomer');
    try {
      const validatedData = createCustomerSchema.parse(req.body);
      console.log('✅ Controller: Data validasi berhasil untuk customer:', validatedData.name);
      
      const customer = await CustomerRepository.create(validatedData);
      console.log('✅ Controller: Berhasil create customer dengan ID:', customer.id);
      
      res.status(201).json(customer);
    } catch (error) {
      console.error('❌ Controller: Error saat createCustomer:', error);
      
      if (error instanceof z.ZodError) {
        console.log('❌ Controller: Validation error:', error.errors);
        res.status(400).json({ 
          error: 'Validation error',
          message: 'Data yang dikirim tidak valid',
          details: error.errors
        });
        return;
      }
      
      res.status(500).json({ 
        error: 'Internal server error',
        message: 'Gagal membuat customer baru'
      });
    }
  }

  /**
   * Update customer berdasarkan ID
   */
  static async updateCustomer(req: Request, res: Response): Promise<void> {
    console.log('🎯 Controller: Memulai updateCustomer untuk ID:', req.params.id);
    console.log('📥 Controller: Request body diterima:', req.body);
    
    try {
      const { id } = req.params;
      console.log('🔍 Controller: Memulai validasi data dengan Zod schema');
      
      const validatedData = updateCustomerSchema.parse(req.body);
      console.log('✅ Controller: Data validasi berhasil untuk update customer ID:', id);
      console.log('📝 Controller: Data yang sudah divalidasi:', validatedData);
      
      console.log('📤 Controller: Memanggil CustomerRepository.update');
      const customer = await CustomerRepository.update(id, validatedData);
      
      console.log('✅ Controller: Berhasil update customer dari repository:', {
        id: customer.id,
        name: customer.name,
        customerNumber: customer.customerNumber,
        updatedAt: customer.updatedAt
      });
      
      console.log('📤 Controller: Mengirim response JSON ke client');
      res.json(customer);
      
    } catch (error) {
      console.error('❌ Controller: Error saat updateCustomer:', error);
      
      if (error instanceof z.ZodError) {
        console.log('❌ Controller: Validation error details:', error.errors);
        console.log('📤 Controller: Mengirim response validation error (400)');
        res.status(400).json({ 
          error: 'Validation error',
          message: 'Data yang dikirim tidak valid',
          details: error.errors
        });
        return;
      }
      
      console.log('📤 Controller: Mengirim response internal server error (500)');
      res.status(500).json({ 
        error: 'Internal server error',
        message: 'Gagal mengupdate customer'
      });
    }
  }

  /**
   * Hapus customer berdasarkan ID
   */
  static async deleteCustomer(req: Request, res: Response): Promise<void> {
    console.log('🎯 Controller: Memulai deleteCustomer untuk ID:', req.params.id);
    try {
      const { id } = req.params;
      await CustomerRepository.delete(id);
      console.log('✅ Controller: Berhasil delete customer dengan ID:', id);
      
      res.status(204).send();
    } catch (error) {
      console.error('❌ Controller: Error saat deleteCustomer:', error);
      res.status(500).json({ 
        error: 'Internal server error',
        message: 'Gagal menghapus customer'
      });
    }
  }
}