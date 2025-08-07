import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticateToken } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Apply authentication middleware to all routes
router.use(authenticateToken);

/**
 * Validation schemas untuk ticket
 */
const createTicketSchema = z.object({
  ticketNumber: z.string().min(1),
  customerNumber: z.string().min(1),
  issueDescription: z.string().min(1),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  status: z.enum(['OPEN', 'IN_PROGRESS', 'CLOSED']).default('OPEN'),
  category: z.string().optional(),
});

const updateTicketSchema = z.object({
  ticketNumber: z.string().min(1).optional(),
  issueDescription: z.string().min(1).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
  status: z.enum(['OPEN', 'IN_PROGRESS', 'CLOSED']).optional(),
  category: z.string().optional(),
});

const createHistorySchema = z.object({
  changedBy: z.string().min(1),
  type: z.enum(['LOG', 'MESSAGE']),
  content: z.string().min(1),
});

const createResolutionSchema = z.object({
  solution: z.string().min(1),
  closedBy: z.string().min(1),
});

/**
 * GET /api/tickets - Mendapatkan semua tickets
 */
router.get('/', async (req, res) => {
  try {
    const tickets = await prisma.ticket.findMany({
      include: {
        customer: true,
        history: {
          orderBy: { timestamp: 'desc' }
        },
        resolution: true
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(tickets);
  } catch (error) {
    console.error('Error fetching tickets:', error);
    res.status(500).json({ error: 'Failed to fetch tickets' });
  }
});

/**
 * GET /api/tickets/:id - Mendapatkan ticket berdasarkan ID
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const ticket = await prisma.ticket.findUnique({
      where: { id },
      include: {
        customer: true,
        history: {
          orderBy: { timestamp: 'desc' }
        },
        resolution: true
      }
    });
    
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }
    
    res.json(ticket);
  } catch (error) {
    console.error('Error fetching ticket:', error);
    res.status(500).json({ error: 'Failed to fetch ticket' });
  }
});

/**
 * POST /api/tickets - Membuat ticket baru
 */
router.post('/', async (req, res) => {
  try {
    const validatedData = createTicketSchema.parse(req.body);
    
    const ticket = await prisma.ticket.create({
      data: {
        ticketNumber: validatedData.ticketNumber,
        customerNumber: validatedData.customerNumber,
        issueDescription: validatedData.issueDescription,
        priority: validatedData.priority,
        status: validatedData.status,
        category: validatedData.category
      },
      include: {
        customer: true,
        history: true,
        resolution: true
      }
    });
    
    res.status(201).json(ticket);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Error creating ticket:', error);
    res.status(500).json({ error: 'Failed to create ticket' });
  }
});

/**
 * PUT /api/tickets/:id - Update ticket
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const validatedData = updateTicketSchema.parse(req.body);
    
    const ticket = await prisma.ticket.update({
      where: { id },
      data: validatedData as any,
      include: {
        customer: true,
        history: true,
        resolution: true
      }
    });
    
    res.json(ticket);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Error updating ticket:', error);
    res.status(500).json({ error: 'Failed to update ticket' });
  }
});

/**
 * POST /api/tickets/:id/history - Menambah history ke ticket
 */
router.post('/:id/history', async (req, res) => {
  try {
    const { id } = req.params;
    const validatedData = createHistorySchema.parse(req.body);
    
    const history = await prisma.ticketHistory.create({
      data: {
        ticketId: id,
        changedBy: validatedData.changedBy,
        type: validatedData.type,
        content: validatedData.content
      }
    });
    
    res.status(201).json(history);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Error creating ticket history:', error);
    res.status(500).json({ error: 'Failed to create ticket history' });
  }
});

/**
 * POST /api/tickets/:id/resolution - Menambah resolusi ke ticket
 */
router.post('/:id/resolution', async (req, res) => {
  try {
    const { id } = req.params;
    const validatedData = createResolutionSchema.parse(req.body);
    
    const resolution = await prisma.ticketResolution.create({
      data: {
        ticketId: id,
        solution: validatedData.solution,
        closedBy: validatedData.closedBy,
        closedAt: new Date()
      }
    });
    
    // Update ticket status to CLOSED
    await prisma.ticket.update({
      where: { id },
      data: { status: 'CLOSED' }
    });
    
    res.status(201).json(resolution);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Error creating ticket resolution:', error);
    res.status(500).json({ error: 'Failed to create ticket resolution' });
  }
});

/**
 * DELETE /api/tickets/:id - Hapus ticket
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    await prisma.ticket.delete({
      where: { id }
    });
    
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting ticket:', error);
    res.status(500).json({ error: 'Failed to delete ticket' });
  }
});

export { router as ticketRoutes };