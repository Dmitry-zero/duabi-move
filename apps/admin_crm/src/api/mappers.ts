import type { Order, Customer, Driver, OrderEvent, OrderExtra } from '../types';

type BackendAddress = {
  addressLine?: string;
  area?: string;
  building?: string;
};

type BackendTrackingEvent = {
  status?: string;
  note?: string;
  createdAt?: string;
};

type BackendOrder = Record<string, unknown> & {
  id: string;
  orderNumber: string;
  customerId: string;
  customer?: { name?: string; phone?: string } | null;
  driverId?: string | null;
  driver?: { user?: { name?: string } } | null;
  pickupAddress?: BackendAddress | string | null;
  dropoffAddress?: BackendAddress | string | null;
  inventoryType?: string;
  status: string;
  scheduledDate: string;
  timeSlot?: string;
  totalPrice: number;
  basePrice?: number;
  extrasPrice?: number;
  needsPacking?: boolean;
  needsAssembly?: boolean;
  extraHelpers?: number;
  needsPackingMaterials?: boolean;
  needsStorage?: boolean;
  trackingEvents?: BackendTrackingEvent[];
  specialInstructions?: string;
  createdAt: string;
  paymentMethod?: string | null;
  paymentStatus?: string;
};

function formatAddress(addr: BackendAddress | string | null | undefined): string {
  if (!addr) return 'N/A';
  if (typeof addr === 'string') return addr;
  const parts = [addr.building, addr.addressLine, addr.area].filter(Boolean);
  return parts.join(', ') || 'N/A';
}

const INVENTORY_LABELS: Record<string, string> = {
  STUDIO: 'Studio', ONE_BR: '1BR', TWO_BR: '2BR', THREE_BR: '3BR',
  FOUR_BR_PLUS: '4BR', CUSTOM: 'Custom',
};

const TIME_SLOT_LABELS: Record<string, string> = {
  ASAP: 'ASAP', MORNING: '8AM-12PM', AFTERNOON: '12PM-5PM', EVENING: '5PM-9PM',
};

const PAYMENT_STATUS_MAP: Record<string, 'PAID' | 'PENDING' | 'REFUNDED'> = {
  CAPTURED: 'PAID', AUTHORIZED: 'PAID', PENDING: 'PENDING',
  REFUNDED: 'REFUNDED', PARTIALLY_REFUNDED: 'REFUNDED', FAILED: 'PENDING',
};

function extractDriverName(driver: unknown): string | undefined {
  if (!driver || typeof driver !== 'object') return undefined;
  const d = driver as Record<string, unknown>;
  if (d.user && typeof d.user === 'object') {
    return ((d.user as Record<string, unknown>).name as string) ?? undefined;
  }
  if (typeof d.name === 'string') return d.name;
  return undefined;
}

export function mapBackendOrder(raw: BackendOrder): Order {
  const extras: OrderExtra[] = [];
  if (raw.needsPacking) extras.push({ name: 'Packing', price: 200, quantity: 1 });
  if (raw.needsAssembly) extras.push({ name: 'Assembly', price: 150, quantity: 1 });
  if (raw.extraHelpers && raw.extraHelpers > 0) extras.push({ name: 'Extra Helpers', price: 50, quantity: raw.extraHelpers });
  if (raw.needsPackingMaterials) extras.push({ name: 'Packing Materials', price: 100, quantity: 1 });
  if (raw.needsStorage) extras.push({ name: 'Storage', price: 300, quantity: 1 });

  const timeline: OrderEvent[] = (raw.trackingEvents ?? []).map((e) => ({
    time: e.createdAt ?? raw.createdAt,
    status: e.status ?? 'PENDING',
    description: e.note ?? e.status ?? '',
  }));

  return {
    id: raw.id,
    orderNumber: raw.orderNumber,
    customerId: raw.customerId,
    customerName: (raw.customer as { name?: string } | null)?.name ?? 'Unknown',
    customerPhone: (raw.customer as { phone?: string } | null)?.phone ?? '',
    driverId: raw.driverId ?? undefined,
    driverName: extractDriverName(raw.driver),
    pickupAddress: formatAddress(raw.pickupAddress as BackendAddress | string | null),
    dropoffAddress: formatAddress(raw.dropoffAddress as BackendAddress | string | null),
    moveSize: (INVENTORY_LABELS[raw.inventoryType ?? ''] ?? 'Custom') as Order['moveSize'],
    status: raw.status as Order['status'],
    scheduledDate: raw.scheduledDate,
    scheduledTime: TIME_SLOT_LABELS[raw.timeSlot ?? ''] ?? '',
    amount: raw.totalPrice,
    extras,
    timeline,
    notes: raw.specialInstructions ?? undefined,
    createdAt: raw.createdAt,
    paymentMethod: raw.paymentMethod ?? 'N/A',
    paymentStatus: PAYMENT_STATUS_MAP[raw.paymentStatus ?? 'PENDING'] ?? 'PENDING',
  };
}

type BackendCustomer = {
  id: string;
  name?: string | null;
  email?: string | null;
  phone: string;
  createdAt: string;
  ordersCount?: number;
  totalSpent?: number;
  lastOrderDate?: string | null;
  orders?: { totalPrice?: number; createdAt?: string }[];
};

export function mapBackendCustomer(raw: BackendCustomer, orders?: unknown[]): Customer {
  const ordersList = (orders ?? raw.orders ?? []) as { totalPrice?: number; createdAt?: string }[];
  return {
    id: raw.id,
    name: raw.name ?? 'Unknown',
    email: raw.email ?? '',
    phone: raw.phone,
    ordersCount: raw.ordersCount ?? ordersList.length,
    totalSpent: raw.totalSpent ?? ordersList.reduce((s, o) => s + (o.totalPrice ?? 0), 0),
    lastOrderDate: raw.lastOrderDate ?? (ordersList.length > 0 ? (ordersList[0]?.createdAt ?? raw.createdAt) : raw.createdAt),
    createdAt: raw.createdAt,
    nationality: '',
    notes: undefined,
  };
}

type BackendDriver = {
  id: string;
  userId?: string;
  user?: { id?: string; name?: string | null; phone?: string; email?: string | null };
  status: string;
  rating: number;
  totalTrips: number;
  vehicle?: {
    plateNumber?: string;
    year?: number;
    vehicleType?: { name?: string };
  } | null;
  documents?: { type: string; status: string; expiresAt?: string | null }[];
  createdAt?: string;
};

const DRIVER_STATUS_MAP: Record<string, Driver['status']> = {
  ONLINE: 'AVAILABLE', OFFLINE: 'OFFLINE', BUSY: 'ON_JOB', ON_BREAK: 'OFFLINE',
};

export function mapBackendDriver(raw: BackendDriver): Driver {
  return {
    id: raw.id,
    name: raw.user?.name ?? 'Unknown',
    phone: raw.user?.phone ?? '',
    email: raw.user?.email ?? '',
    status: DRIVER_STATUS_MAP[raw.status] ?? 'OFFLINE',
    rating: raw.rating,
    tripsCompleted: raw.totalTrips,
    vehicle: {
      type: (raw.vehicle?.vehicleType?.name ?? 'Pickup Truck') as Driver['vehicle']['type'],
      plateNumber: raw.vehicle?.plateNumber ?? '',
      year: raw.vehicle?.year ?? 2024,
      capacity: '',
    },
    documents: (raw.documents ?? []).map((d) => ({
      type: d.type,
      status: d.status === 'APPROVED' ? 'VERIFIED' as const : d.status === 'EXPIRED' ? 'EXPIRED' as const : 'PENDING' as const,
      expiryDate: d.expiresAt ?? '',
    })),
    earnings: 0,
    joinedDate: raw.createdAt ?? '',
    avatar: undefined,
  };
}
