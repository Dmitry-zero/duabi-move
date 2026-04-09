import { z } from 'zod';

import { InventoryType, OrderStatus, TimeSlot } from '../../generated/prisma/index.js';
import { paginationSchema } from './common.validator.js';

export const orderItemSchema = z.object({
  name: z.string().trim().min(1).max(120),
  quantity: z.coerce.number().int().min(1).max(500),
  category: z.string().trim().min(1).max(60).optional().nullable(),
  notes: z.string().trim().max(255).optional().nullable(),
});

export const estimatePricingSchema = z.object({
  vehicleTypeId: z.string().uuid(),
  distanceKm: z.number().positive().max(500),
  inventoryType: z.nativeEnum(InventoryType),
  pickupFloor: z.coerce.number().int().min(0).max(150).optional().nullable(),
  dropoffFloor: z.coerce.number().int().min(0).max(150).optional().nullable(),
  pickupHasElevator: z.boolean().default(false),
  dropoffHasElevator: z.boolean().default(false),
  needsPacking: z.boolean().default(false),
  needsAssembly: z.boolean().default(false),
  extraHelpers: z.coerce.number().int().min(0).max(12).default(0),
  needsPackingMaterials: z.boolean().default(false),
  needsStorage: z.boolean().default(false),
  promoCode: z.string().trim().min(2).max(40).optional().nullable(),
  surgeMultiplier: z.number().min(1).max(5).optional().nullable(),
});

export const createOrderSchema = estimatePricingSchema.extend({
  pickupAddressId: z.string().uuid(),
  dropoffAddressId: z.string().uuid(),
  scheduledDate: z.coerce.date(),
  timeSlot: z.nativeEnum(TimeSlot),
  specialInstructions: z.string().trim().max(500).optional().nullable(),
  items: z.array(orderItemSchema).max(100).default([]),
});

export const updateOrderSchema = createOrderSchema.partial().extend({
  paymentMethod: z.string().trim().min(2).max(30).optional().nullable(),
});

export const orderIdParamSchema = z.object({
  orderId: z.string().uuid(),
});

export const orderListQuerySchema = paginationSchema.extend({
  status: z.nativeEnum(OrderStatus).optional(),
});

export const cancelOrderSchema = z.object({
  reason: z.string().trim().min(3).max(255),
});

export const confirmOrderSchema = z.object({
  paymentMethod: z.string().trim().min(2).max(30),
});

export const rateOrderSchema = z.object({
  stars: z.coerce.number().int().min(1).max(5),
  tags: z.array(z.string().trim().min(1).max(50)).max(10).default([]),
  comment: z.string().trim().max(500).optional().nullable(),
  tipAmount: z.number().min(0).max(5000).optional().nullable(),
});

export const assignDriverSchema = z.object({
  driverId: z.string().uuid(),
});

export const updateOrderStatusSchema = z.object({
  status: z.nativeEnum(OrderStatus),
  note: z.string().trim().max(500).optional().nullable(),
  lat: z.number().min(-90).max(90).optional().nullable(),
  lng: z.number().min(-180).max(180).optional().nullable(),
});
