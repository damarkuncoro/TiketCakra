import { z } from 'zod';

/**
 * Schema validasi untuk membuat customer baru
 */
export const createCustomerSchema = z.object({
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

/**
 * Schema validasi untuk update customer
 */
export const updateCustomerSchema = z.object({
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
 * Tipe data untuk create customer
 */
export type CreateCustomerData = z.infer<typeof createCustomerSchema>;

/**
 * Tipe data untuk update customer
 */
export type UpdateCustomerData = z.infer<typeof updateCustomerSchema>;