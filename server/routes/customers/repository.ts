import { PrismaClient, Customer } from '@prisma/client';
import { CreateCustomerData, UpdateCustomerData } from './validation';

const prisma = new PrismaClient();

/**
 * Repository untuk operasi database customer
 */
export class CustomerRepository {
  /**
   * Mendapatkan semua customers
   */
  static async findAll(): Promise<Customer[]> {
    console.log('🔍 Repository: Memulai findAll customers');
    try {
      const customers = await prisma.customer.findMany({
        orderBy: { createdAt: 'desc' }
      });
      console.log('✅ Repository: Berhasil fetch', customers.length, 'customers');
      return customers;
    } catch (error) {
      console.error('❌ Repository: Error saat findAll customers:', error);
      throw error;
    }
  }

  /**
   * Mendapatkan customer berdasarkan ID dengan relasi tickets
   */
  static async findById(id: string): Promise<Customer | null> {
    console.log('🔍 Repository: Memulai findById untuk ID:', id);
    try {
      const customer = await prisma.customer.findUnique({
        where: { id },
        include: {
          tickets: {
            include: {
              history: true,
              resolution: true
            }
          }
        }
      });
      
      if (customer) {
        console.log('✅ Repository: Customer ditemukan:', customer.name, 'dengan', customer.tickets.length, 'tickets');
      } else {
        console.log('❌ Repository: Customer tidak ditemukan dengan ID:', id);
      }
      
      return customer;
    } catch (error) {
      console.error('❌ Repository: Error saat findById:', error);
      throw error;
    }
  }

  /**
   * Membuat customer baru
   */
  static async create(data: CreateCustomerData): Promise<Customer> {
    console.log('🔍 Repository: Memulai create customer:', data.name);
    try {
      const customerData = {
        customerNumber: data.customerNumber,
        name: data.name,
        subscriptionDate: new Date(data.subscriptionDate),
        speed: data.speed,
        price: data.price,
        phoneNumber: data.phoneNumber,
        address: data.address,
        ...(data.taxId && { taxId: data.taxId }),
        ...(data.topology && { topology: data.topology }),
        ...(data.notes && { notes: data.notes }),
      };
      
      const customer = await prisma.customer.create({
        data: customerData
      });
      
      console.log('✅ Repository: Berhasil create customer dengan ID:', customer.id);
      return customer;
    } catch (error) {
      console.error('❌ Repository: Error saat create customer:', error);
      throw error;
    }
  }

  /**
   * Update customer berdasarkan ID
   */
  static async update(id: string, data: UpdateCustomerData): Promise<Customer> {
    console.log('🔍 Repository: Memulai update customer ID:', id);
    console.log('📝 Repository: Data input untuk update:', data);
    
    try {
      console.log('🔄 Repository: Menyiapkan data untuk Prisma update');
      const updateData: Record<string, any> = {};
      
      if (data.customerNumber !== undefined) {
        updateData.customerNumber = data.customerNumber;
        console.log('📝 Repository: Menambah customerNumber ke updateData:', data.customerNumber);
      }
      if (data.name !== undefined) {
        updateData.name = data.name;
        console.log('📝 Repository: Menambah name ke updateData:', data.name);
      }
      if (data.subscriptionDate !== undefined) {
        updateData.subscriptionDate = new Date(data.subscriptionDate);
        console.log('📝 Repository: Menambah subscriptionDate ke updateData:', data.subscriptionDate);
      }
      if (data.speed !== undefined) {
        updateData.speed = data.speed;
        console.log('📝 Repository: Menambah speed ke updateData:', data.speed);
      }
      if (data.price !== undefined) {
        updateData.price = data.price;
        console.log('📝 Repository: Menambah price ke updateData:', data.price);
      }
      if (data.phoneNumber !== undefined) {
        updateData.phoneNumber = data.phoneNumber;
        console.log('📝 Repository: Menambah phoneNumber ke updateData:', data.phoneNumber);
      }
      if (data.address !== undefined) {
        updateData.address = data.address;
        console.log('📝 Repository: Menambah address ke updateData:', data.address);
      }
      if (data.taxId !== undefined) {
        updateData.taxId = data.taxId;
        console.log('📝 Repository: Menambah taxId ke updateData:', data.taxId);
      }
      if (data.topology !== undefined) {
        updateData.topology = data.topology;
        console.log('📝 Repository: Menambah topology ke updateData:', data.topology);
      }
      if (data.notes !== undefined) {
        updateData.notes = data.notes;
        console.log('📝 Repository: Menambah notes ke updateData:', data.notes);
      }
      
      console.log('📝 Repository: Final updateData untuk Prisma:', updateData);
      console.log('🗄️ Repository: Menjalankan prisma.customer.update');
      
      const customer = await prisma.customer.update({
        where: { id },
        data: updateData
      });
      
      console.log('✅ Repository: Berhasil update customer dari database:', {
        id: customer.id,
        name: customer.name,
        customerNumber: customer.customerNumber,
        updatedAt: customer.updatedAt
      });
      
      return customer;
    } catch (error) {
      console.error('❌ Repository: Error saat update customer:', error);
      console.log('❌ Repository: Error type:', typeof error);
      console.log('❌ Repository: Error details:', error);
      throw error;
    }
  }

  /**
   * Hapus customer berdasarkan ID
   */
  static async delete(id: string): Promise<void> {
    console.log('🔍 Repository: Memulai delete customer ID:', id);
    try {
      await prisma.customer.delete({
        where: { id }
      });
      
      console.log('✅ Repository: Berhasil delete customer dengan ID:', id);
    } catch (error) {
      console.error('❌ Repository: Error saat delete customer:', error);
      throw error;
    }
  }
}