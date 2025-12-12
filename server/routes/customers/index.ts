/**
 * Customer module exports
 * Mengekspor semua komponen customer sesuai SRP
 */

export { CustomerController } from './controller';
export { CustomerRepository } from './repository';
export { 
  createCustomerSchema, 
  updateCustomerSchema
} from './validation';
export type { 
  CreateCustomerData, 
  UpdateCustomerData 
} from './validation';
export { default as customerRoutes } from './routes';