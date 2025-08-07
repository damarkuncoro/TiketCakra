import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticateToken } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Apply authentication middleware to all routes
router.use(authenticateToken);

/**
 * Validation schema untuk customer
 */
const createCustomerSchema = z.object({
  customerNumber: z.string().min(1, 'Customer number is required'),
  name: z.string().min(1, 'Name is required'),
  subscriptionDate: z.string().datetime('Invalid date format'),
  speed: z.string().min(1, 'Speed is required'),
  price: z.number().int('Price must be an integer').positive('Price must be positive'),
  taxId: z.string().optional(),
  phoneNumber: z.string().min(1, 'Phone number is required'),
  address: z.string().min(1, 'Address is required'),
  topology: z.string().optional(),
  notes: z.string().optional(),
});

const updateCustomerSchema = z.object({
  customerNumber: z.string().min(1, 'Customer number is required').optional(),
  name: z.string().min(1, 'Name is required').optional(),
  subscriptionDate: z.string().datetime('Invalid date format').optional(),
  speed: z.string().min(1, 'Speed is required').optional(),
  price: z.number().int('Price must be an integer').positive('Price must be positive').optional(),
  taxId: z.string().optional(),
  phoneNumber: z.string().min(1, 'Phone number is required').optional(),
  address: z.string().min(1, 'Address is required').optional(),
  topology: z.string().optional(),
  notes: z.string().optional(),
});

/**
 * GET /api/customers - Mendapatkan semua customers
 */
router.get('/', async (req, res) => {
  try {
    const customers = await prisma.customer.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(customers);
  } catch (error) {
    console.error('Error fetching customers:', error);
    res.status(500).json({ error: 'Failed to fetch customers' });
  }
});

/**
 * GET /api/customers/:id - Mendapatkan customer berdasarkan ID
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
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
    
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    
    res.json(customer);
  } catch (error) {
    console.error('Error fetching customer:', error);
    res.status(500).json({ error: 'Failed to fetch customer' });
  }
});

/**
 * POST /api/customers - Membuat customer baru
 */
router.post('/', async (req, res) => {
  try {
    const validatedData = createCustomerSchema.parse(req.body);
    
    const customerData = {
      customerNumber: validatedData.customerNumber,
      name: validatedData.name,
      subscriptionDate: new Date(validatedData.subscriptionDate),
      speed: validatedData.speed,
      price: validatedData.price,
      phoneNumber: validatedData.phoneNumber,
      address: validatedData.address,
      ...(validatedData.taxId && { taxId: validatedData.taxId }),
      ...(validatedData.topology && { topology: validatedData.topology }),
      ...(validatedData.notes && { notes: validatedData.notes }),
    };
    
    const customer = await prisma.customer.create({
      data: customerData
    });
    
    res.status(201).json(customer);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Error creating customer:', error);
    res.status(500).json({ error: 'Failed to create customer' });
  }
});

/**
 * PUT /api/customers/:id - Update customer
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const validatedData = updateCustomerSchema.parse(req.body);
    
    const updateData: Record<string, any> = {};
    
    if (validatedData.customerNumber !== undefined) {
      updateData.customerNumber = validatedData.customerNumber;
    }
    if (validatedData.name !== undefined) {
      updateData.name = validatedData.name;
    }
    if (validatedData.subscriptionDate !== undefined) {
      updateData.subscriptionDate = new Date(validatedData.subscriptionDate);
    }
    if (validatedData.speed !== undefined) {
      updateData.speed = validatedData.speed;
    }
    if (validatedData.price !== undefined) {
      updateData.price = validatedData.price;
    }
    if (validatedData.phoneNumber !== undefined) {
      updateData.phoneNumber = validatedData.phoneNumber;
    }
    if (validatedData.address !== undefined) {
      updateData.address = validatedData.address;
    }
    if (validatedData.taxId !== undefined) {
      updateData.taxId = validatedData.taxId;
    }
    if (validatedData.topology !== undefined) {
      updateData.topology = validatedData.topology;
    }
    if (validatedData.notes !== undefined) {
      updateData.notes = validatedData.notes;
    }
    
    const customer = await prisma.customer.update({
      where: { id },
      data: updateData
    });
    
    res.json(customer);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Error updating customer:', error);
    res.status(500).json({ error: 'Failed to update customer' });
  }
});

/**
 * DELETE /api/customers/:id - Hapus customer
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    await prisma.customer.delete({
      where: { id }
    });
    
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting customer:', error);
    res.status(500).json({ error: 'Failed to delete customer' });
  }
});

export { router as customerRoutes };