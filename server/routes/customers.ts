import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const router = Router();
const prisma = new PrismaClient();

/**
 * Validation schema untuk customer
 */
const createCustomerSchema = z.object({
  customerNumber: z.string().min(1),
  name: z.string().min(1),
  subscriptionDate: z.string().datetime(),
  speed: z.string().min(1),
  price: z.number().positive(),
  taxId: z.string().optional(),
  phoneNumber: z.string().min(1),
  address: z.string().min(1),
  topology: z.string().optional(),
  notes: z.string().optional(),
});

const updateCustomerSchema = createCustomerSchema.partial();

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
    
    const customer = await prisma.customer.create({
      data: {
        ...validatedData,
        subscriptionDate: new Date(validatedData.subscriptionDate)
      }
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
    
    const updateData: any = { ...validatedData };
    if (validatedData.subscriptionDate) {
      updateData.subscriptionDate = new Date(validatedData.subscriptionDate);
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