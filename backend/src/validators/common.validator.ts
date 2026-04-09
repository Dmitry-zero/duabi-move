import { z } from 'zod';

import {
  DocumentStatus,
  DriverStatus,
  TicketPriority,
  TicketStatus,
  UserStatus,
} from '../../generated/prisma/index.js';

export const phoneSchema = z.string().regex(/^\+971\d{8,9}$/, 'Phone must be in +971 format');

export const uuidParamSchema = z.object({
  id: z.string().uuid(),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const addressInputSchema = z.object({
  label: z.string().trim().min(1).max(40).optional().nullable(),
  addressLine: z.string().trim().min(5).max(255),
  area: z.string().trim().min(2).max(120).optional().nullable(),
  building: z.string().trim().min(1).max(120).optional().nullable(),
  apartment: z.string().trim().min(1).max(120).optional().nullable(),
  floor: z.coerce.number().int().min(0).max(150).optional().nullable(),
  hasElevator: z.boolean().default(false),
  parkingInfo: z.string().trim().max(255).optional().nullable(),
  lat: z.number().min(-90).max(90).optional().nullable(),
  lng: z.number().min(-180).max(180).optional().nullable(),
  isDefault: z.boolean().default(false),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(120).optional().nullable(),
  email: z.email().optional().nullable(),
  avatar: z.url().optional().nullable(),
});

export const addressIdParamSchema = z.object({
  addressId: z.string().uuid(),
});

export const driverIdParamSchema = z.object({
  driverId: z.string().uuid(),
});

export const ticketIdParamSchema = z.object({
  ticketId: z.string().uuid(),
});

export const customerIdParamSchema = z.object({
  customerId: z.string().uuid(),
});

export const driverCreateSchema = z.object({
  phone: phoneSchema,
  email: z.email().optional().nullable(),
  name: z.string().trim().min(2).max(120),
  licenseNumber: z.string().trim().min(3).max(80).optional().nullable(),
  licenseExpiry: z.coerce.date().optional().nullable(),
  tradeLicense: z.string().trim().min(3).max(80).optional().nullable(),
  vehicleId: z.string().uuid().optional().nullable(),
  status: z.nativeEnum(DriverStatus).default(DriverStatus.OFFLINE),
  documentStatus: z.nativeEnum(DocumentStatus).default(DocumentStatus.PENDING),
});

export const driverUpdateSchema = driverCreateSchema.partial().extend({
  currentLat: z.number().min(-90).max(90).optional().nullable(),
  currentLng: z.number().min(-180).max(180).optional().nullable(),
});

export const ticketCreateSchema = z.object({
  subject: z.string().trim().min(3).max(160),
  priority: z.nativeEnum(TicketPriority).default(TicketPriority.MEDIUM),
  orderId: z.string().uuid().optional().nullable(),
  message: z.string().trim().min(3).max(2000),
});

export const ticketUpdateSchema = z.object({
  status: z.nativeEnum(TicketStatus).optional(),
  priority: z.nativeEnum(TicketPriority).optional(),
  assignedTo: z.string().uuid().optional().nullable(),
});

export const ticketMessageSchema = z.object({
  message: z.string().trim().min(1).max(2000),
  isInternal: z.boolean().default(false),
});

export const customerListQuerySchema = paginationSchema.extend({
  search: z.string().trim().min(1).max(120).optional(),
});

export const customerUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional().nullable(),
  email: z.email().optional().nullable(),
  status: z.nativeEnum(UserStatus).optional(),
});

export const reportQuerySchema = z.object({
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
});
