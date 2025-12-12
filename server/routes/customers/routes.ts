import { Router } from 'express';
import { CustomerController } from './controller';

const router = Router();

/**
 * Routes untuk customer endpoints
 */

// GET /api/customers - Mendapatkan semua customers
router.get('/', CustomerController.getAllCustomers);

// GET /api/customers/:id - Mendapatkan customer berdasarkan ID
router.get('/:id', CustomerController.getCustomerById);

// POST /api/customers - Membuat customer baru
router.post('/', CustomerController.createCustomer);

// PUT /api/customers/:id - Update customer berdasarkan ID
router.put('/:id', CustomerController.updateCustomer);

// DELETE /api/customers/:id - Hapus customer berdasarkan ID
router.delete('/:id', CustomerController.deleteCustomer);

export default router;