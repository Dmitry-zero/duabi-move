import type { Server as SocketIOServer } from 'socket.io';
import type {
  DriverProfile,
  DriverStatus,
  DocumentStatus,
  InventoryType,
  OrderStatus,
  PaymentStatus,
  TicketPriority,
  TicketStatus,
  TimeSlot,
  UserRole,
  UserStatus,
  Vehicle,
  VehicleType,
} from '../../generated/prisma/index.js';

export interface AuthTokenPayload {
  sub: string;
  phone: string;
  role: UserRole;
  type: 'access' | 'refresh';
}

export interface RequestUser {
  id: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  name: string | null;
  email: string | null;
}

export interface PaginationInput {
  page: number;
  limit: number;
}

export interface OrderItemInput {
  name: string;
  quantity: number;
  category?: string | null;
  notes?: string | null;
}

export interface PriceEstimateInput {
  vehicleTypeId: string;
  distanceKm: number;
  inventoryType: InventoryType;
  pickupFloor?: number | null;
  dropoffFloor?: number | null;
  pickupHasElevator?: boolean;
  dropoffHasElevator?: boolean;
  needsPacking?: boolean;
  needsAssembly?: boolean;
  extraHelpers?: number;
  needsPackingMaterials?: boolean;
  needsStorage?: boolean;
  promoCode?: string | null;
  surgeMultiplier?: number | null;
}

export interface PriceEstimateBreakdown {
  currency: 'AED';
  vehicleType: VehicleType;
  basePrice: number;
  distanceCharge: number;
  floorCharge: number;
  extrasPrice: number;
  surgeMultiplier: number;
  subtotal: number;
  discount: number;
  total: number;
  appliedPromoCode: string | null;
  lineItems: Array<{ label: string; amount: number }>;
}

export interface OrderCreateInput extends PriceEstimateInput {
  pickupAddressId: string;
  dropoffAddressId: string;
  scheduledDate: Date;
  timeSlot: TimeSlot;
  specialInstructions?: string | null;
  items?: OrderItemInput[];
}

export interface OrderUpdateInput extends Partial<OrderCreateInput> {
  paymentMethod?: string | null;
}

export interface AddressInput {
  label?: string | null;
  addressLine: string;
  area?: string | null;
  building?: string | null;
  apartment?: string | null;
  floor?: number | null;
  hasElevator?: boolean;
  parkingInfo?: string | null;
  lat?: number | null;
  lng?: number | null;
  isDefault?: boolean;
}

export interface TicketCreateInput {
  subject: string;
  priority?: TicketPriority;
  orderId?: string | null;
  message: string;
}

export interface TicketUpdateInput {
  status?: TicketStatus;
  priority?: TicketPriority;
  assignedTo?: string | null;
}

export interface DriverCreateInput {
  phone: string;
  email?: string | null;
  name: string;
  licenseNumber?: string | null;
  licenseExpiry?: Date | null;
  tradeLicense?: string | null;
  vehicleId?: string | null;
  status?: DriverStatus;
  documentStatus?: DocumentStatus;
}

export interface DriverUpdateInput extends Partial<DriverCreateInput> {
  currentLat?: number | null;
  currentLng?: number | null;
}

export interface DriverSummary extends DriverProfile {
  user: {
    id: string;
    name: string | null;
    phone: string;
    email: string | null;
  };
  vehicle: (Vehicle & { vehicleType?: VehicleType }) | null;
  documents: Array<{ id: string; type: string; status: string; expiresAt: Date | null }>;
}

export interface TrackingUpdateInput {
  status: OrderStatus;
  note?: string | null;
  lat?: number | null;
  lng?: number | null;
}

export interface OrderTrackingPayload {
  orderId: string;
  orderNumber: string;
  status: OrderStatus;
  note: string | null;
  lat: number | null;
  lng: number | null;
  occurredAt: Date;
}

export interface SocketStore {
  io?: SocketIOServer;
}

declare global {
  namespace Express {
    interface Request {
      user?: RequestUser;
    }
  }
}

export {};
