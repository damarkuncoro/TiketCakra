import { z } from 'zod';

/**
 * Schema validasi untuk prioritas tiket
 */
export const PrioritySchema = z.enum(['LOW', 'MEDIUM', 'HIGH']);

/**
 * Schema validasi untuk status tiket
 */
export const TicketStatusSchema = z.enum(['OPEN', 'IN_PROGRESS', 'CLOSED']);

/**
 * Schema validasi untuk tipe history
 */
export const HistoryTypeSchema = z.enum(['LOG', 'MESSAGE']);

/**
 * Schema validasi untuk membuat pelanggan baru
 */
export const CreateCustomerSchema = z.object({
  customerNumber: z.string().min(1, 'Nomor pelanggan wajib diisi'),
  name: z.string().min(1, 'Nama pelanggan wajib diisi'),
  subscriptionDate: z.date(),
  speed: z.string().min(1, 'Kecepatan internet wajib diisi'),
  price: z.number().positive('Harga harus lebih dari 0'),
  taxId: z.string().optional(),
  phoneNumber: z.string().min(1, 'Nomor telepon wajib diisi'),
  address: z.string().min(1, 'Alamat wajib diisi'),
  topology: z.string().optional(),
  notes: z.string().optional()
});

/**
 * Schema validasi untuk update pelanggan
 */
export const UpdateCustomerSchema = CreateCustomerSchema.partial().omit({
  customerNumber: true
});

/**
 * Schema validasi untuk membuat tiket baru
 */
export const CreateTicketSchema = z.object({
  ticketNumber: z.string().min(1, 'Nomor tiket wajib diisi'),
  customerNumber: z.string().min(1, 'Nomor pelanggan wajib diisi'),
  issueDescription: z.string().min(1, 'Deskripsi masalah wajib diisi'),
  priority: PrioritySchema,
  status: TicketStatusSchema.default('OPEN'),
  category: z.string().optional()
});

/**
 * Schema validasi untuk update tiket
 */
export const UpdateTicketSchema = z.object({
  issueDescription: z.string().min(1, 'Deskripsi masalah wajib diisi').optional(),
  priority: PrioritySchema.optional(),
  status: TicketStatusSchema.optional(),
  category: z.string().optional()
});

/**
 * Schema validasi untuk membuat history tiket
 */
export const CreateTicketHistorySchema = z.object({
  ticketId: z.string().min(1, 'ID tiket wajib diisi'),
  changedBy: z.string().min(1, 'Nama pengubah wajib diisi'),
  type: HistoryTypeSchema,
  content: z.string().min(1, 'Konten history wajib diisi')
});

/**
 * Schema validasi untuk membuat resolusi tiket
 */
export const CreateTicketResolutionSchema = z.object({
  ticketId: z.string().min(1, 'ID tiket wajib diisi'),
  solution: z.string().min(1, 'Solusi wajib diisi'),
  closedBy: z.string().min(1, 'Nama penutup tiket wajib diisi')
});

/**
 * Tipe TypeScript yang diekstrak dari schema Zod
 */
export type CreateCustomerInput = z.infer<typeof CreateCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof UpdateCustomerSchema>;
export type CreateTicketInput = z.infer<typeof CreateTicketSchema>;
export type UpdateTicketInput = z.infer<typeof UpdateTicketSchema>;
export type CreateTicketHistoryInput = z.infer<typeof CreateTicketHistorySchema>;
export type CreateTicketResolutionInput = z.infer<typeof CreateTicketResolutionSchema>;