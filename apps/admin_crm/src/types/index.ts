export const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'DRIVER_EN_ROUTE',
  'AT_PICKUP',
  'LOADING',
  'IN_TRANSIT',
  'AT_DROPOFF',
  'UNLOADING',
  'COMPLETED',
  'CANCELLED',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const DRIVER_STATUSES = ['AVAILABLE', 'ON_JOB', 'OFFLINE', 'SUSPENDED'] as const;
export type DriverStatus = (typeof DRIVER_STATUSES)[number];

export const TICKET_STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

export const VEHICLE_TYPES = ['Pickup Truck', '3-Ton Truck', '7-Ton Truck', '10-Ton Truck'] as const;
export type VehicleType = (typeof VEHICLE_TYPES)[number];

export const MOVE_SIZES = ['Studio', '1BR', '2BR', '3BR', '4BR', 'Villa', 'Office'] as const;
export type MoveSize = (typeof MOVE_SIZES)[number];

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  ordersCount: number;
  totalSpent: number;
  lastOrderDate: string;
  createdAt: string;
  nationality: string;
  notes?: string;
}

export interface Vehicle {
  type: VehicleType;
  plateNumber: string;
  year: number;
  capacity: string;
}

export interface DriverDocument {
  type: string;
  status: 'VERIFIED' | 'PENDING' | 'EXPIRED';
  expiryDate: string;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  email: string;
  status: DriverStatus;
  rating: number;
  tripsCompleted: number;
  vehicle: Vehicle;
  documents: DriverDocument[];
  earnings: number;
  joinedDate: string;
  avatar?: string;
}

export interface OrderEvent {
  time: string;
  status: string;
  description: string;
}

export interface OrderExtra {
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  driverId?: string;
  driverName?: string;
  pickupAddress: string;
  dropoffAddress: string;
  moveSize: MoveSize;
  status: OrderStatus;
  scheduledDate: string;
  scheduledTime: string;
  amount: number;
  extras: OrderExtra[];
  timeline: OrderEvent[];
  notes?: string;
  createdAt: string;
  paymentMethod: string;
  paymentStatus: 'PAID' | 'PENDING' | 'REFUNDED';
}

export interface DashboardStats {
  todaysOrders: number;
  todaysOrdersTrend: number;
  revenue: number;
  revenueTrend: number;
  activeDrivers: number;
  activeDriversTrend: number;
  pendingIssues: number;
  pendingIssuesTrend: number;
}

export interface ChartDataPoint {
  date: string;
  orders: number;
  revenue: number;
}

export interface TicketMessage {
  id: string;
  sender: string;
  senderType: 'customer' | 'agent';
  message: string;
  timestamp: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  customerName: string;
  customerEmail: string;
  orderId?: string;
  status: TicketStatus;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  createdAt: string;
  updatedAt: string;
  messages: TicketMessage[];
}

export interface PricingRate {
  moveSize: MoveSize;
  baseRate: number;
  perKm: number;
}

export interface ExtraPricing {
  name: string;
  price: number;
  unit: string;
}

export interface PromoCode {
  id: string;
  code: string;
  discount: number;
  discountType: 'PERCENTAGE' | 'FIXED';
  usageCount: number;
  maxUsage: number;
  validFrom: string;
  validUntil: string;
  isActive: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  status: 'ACTIVE' | 'INACTIVE';
  lastActive: string;
}

export interface ServiceArea {
  id: string;
  name: string;
  isActive: boolean;
}

export interface BusinessHours {
  day: string;
  open: string;
  close: string;
  isOpen: boolean;
}
