export enum TicketStatus {
  OPEN = 'Open',
  IN_PROGRESS = 'In Progress',
  CLOSED = 'Closed',
}

export enum Priority {
  LOW = 'Rendah',
  MEDIUM = 'Sedang',
  HIGH = 'Tinggi',
}

export enum HistoryType {
  LOG = 'LOG',
  MESSAGE = 'MESSAGE',
}

export interface TicketHistory {
  timestamp: string; // ISO date string
  changedBy: string; // e.g., 'Admin', 'AI System'
  type: HistoryType;
  content: string; // e.g., 'Status changed from Open to In Progress' or a message from an officer
}

export interface TicketResolution {
  solution: string;
  closedBy: string;
  closedAt: string; // ISO date string
}

export interface Ticket {
  id: string;
  customerName: string;
  customerNumber: string;
  issueDescription: string;
  priority: Priority;
  status: TicketStatus;
  createdAt: string; // ISO date string
  category?: string;
  history: TicketHistory[];
  resolution?: TicketResolution;
}

export interface AISuggestion {
  category: string;
  priority: Priority;
  troubleshootingSteps: string[];
}

export interface Customer {
    id: string; // Using customerNumber as the unique ID
    customerNumber: string;
    name: string;
    subscriptionDate: string; // ISO date string
    speed: string;
    price: number;
    taxId?: string; // NPWP
    phoneNumber: string;
    address: string;
    topology?: string;
    notes?: string;
    // These will be calculated on the fly
    totalTickets?: number;
    openTickets?: number;
}

export interface User {
  id: string;
  username: string;
  email: string;
  role: 'ADMIN' | 'OPERATOR';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
}