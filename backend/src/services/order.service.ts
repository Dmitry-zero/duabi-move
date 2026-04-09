import {
  DriverStatus,
  OrderStatus,
  PaymentStatus,
  UserRole,
  type Address,
  type DriverProfile,
  type Order,
  type OrderItem,
  type Payment,
  type TrackingEvent,
  type User,
  type VehicleType,
} from '../../generated/prisma/index.js';

import { getSocketServer, prisma } from '../config/index.js';
import type {
  OrderCreateInput,
  OrderTrackingPayload,
  OrderUpdateInput,
  RequestUser,
  TrackingUpdateInput,
} from '../types/index.js';
import { generateOrderNumber } from '../utils/orderNumber.js';
import { BadRequestError, ForbiddenError, NotFoundError } from '../utils/errors.js';
import { estimatePrice } from './pricing.service.js';

const statusTransitions: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
  [OrderStatus.CONFIRMED]: [OrderStatus.DRIVER_EN_ROUTE, OrderStatus.CANCELLED],
  [OrderStatus.DRIVER_EN_ROUTE]: [OrderStatus.AT_PICKUP, OrderStatus.CANCELLED],
  [OrderStatus.AT_PICKUP]: [OrderStatus.LOADING, OrderStatus.CANCELLED],
  [OrderStatus.LOADING]: [OrderStatus.IN_TRANSIT, OrderStatus.CANCELLED],
  [OrderStatus.IN_TRANSIT]: [OrderStatus.AT_DROPOFF, OrderStatus.CANCELLED],
  [OrderStatus.AT_DROPOFF]: [OrderStatus.UNLOADING, OrderStatus.CANCELLED],
  [OrderStatus.UNLOADING]: [OrderStatus.COMPLETED, OrderStatus.CANCELLED],
  [OrderStatus.COMPLETED]: [],
  [OrderStatus.CANCELLED]: [OrderStatus.REFUNDED],
  [OrderStatus.REFUNDED]: [],
};

const buildOrderTrackingPayload = (order: Order, event: TrackingEvent): OrderTrackingPayload => ({
  orderId: order.id,
  orderNumber: order.orderNumber,
  status: event.status,
  note: event.note,
  lat: event.lat,
  lng: event.lng,
  occurredAt: event.createdAt,
});

const assertOrderAccess = (order: Order, user: RequestUser): void => {
  if (user.role === UserRole.ADMIN || user.role === UserRole.SUPPORT) {
    return;
  }

  if (user.role === UserRole.DRIVER) {
    return;
  }

  if (order.customerId !== user.id) {
    throw new ForbiddenError('You do not have access to this order');
  }
};

const getOrderByIdOrThrow = async (orderId: string): Promise<Order> => {
  const order = await prisma.order.findUnique({ where: { id: orderId } });

  if (!order) {
    throw new NotFoundError('Order not found');
  }

  return order;
};

const getCustomerAddress = async (userId: string, addressId: string): Promise<Address> => {
  const address = await prisma.address.findUnique({ where: { id: addressId } });

  if (!address || address.userId !== userId) {
    throw new BadRequestError('Selected address was not found for this customer');
  }

  return address;
};

const hydrateOrder = async (order: Order) => {
  const [customer, driver, vehicleType, pickupAddress, dropoffAddress, items, trackingEvents, payment, rating] = await Promise.all([
    prisma.user.findUnique({ where: { id: order.customerId } }),
    order.driverId ? prisma.driverProfile.findUnique({ where: { id: order.driverId }, include: { user: true } }) : Promise.resolve(null),
    prisma.vehicleType.findUnique({ where: { id: order.vehicleTypeId } }),
    prisma.address.findUnique({ where: { id: order.pickupAddressId } }),
    prisma.address.findUnique({ where: { id: order.dropoffAddressId } }),
    prisma.orderItem.findMany({ where: { orderId: order.id } }),
    prisma.trackingEvent.findMany({ where: { orderId: order.id }, orderBy: { createdAt: 'asc' } }),
    prisma.payment.findFirst({ where: { orderId: order.id } }),
    prisma.rating.findFirst({ where: { orderId: order.id } }),
  ]);

  return {
    ...order,
    customer,
    driver,
    vehicleType,
    pickupAddress,
    dropoffAddress,
    items,
    trackingEvents,
    payment,
    rating,
  };
};

const createTrackingEvent = async (order: Order, input: TrackingUpdateInput): Promise<TrackingEvent> => {
  const event = await prisma.trackingEvent.create({
    data: {
      orderId: order.id,
      status: input.status,
      note: input.note,
      lat: input.lat,
      lng: input.lng,
    },
  });

  const io = getSocketServer();

  if (io) {
    io.to(order.id).emit('order:status', buildOrderTrackingPayload(order, event));
  }

  return event;
};

const ensureTransitionAllowed = (currentStatus: OrderStatus, nextStatus: OrderStatus): void => {
  if (currentStatus === nextStatus) {
    return;
  }

  const allowedTransitions = statusTransitions[currentStatus];

  if (!allowedTransitions.includes(nextStatus)) {
    throw new BadRequestError(`Invalid order status transition from ${currentStatus} to ${nextStatus}`);
  }
};

const getDriverProfileForUser = async (userId: string): Promise<DriverProfile | null> => {
  return prisma.driverProfile.findFirst({ where: { userId } });
};

const enforceRoleScopedAccess = async (order: Order, user: RequestUser): Promise<void> => {
  if (user.role === UserRole.DRIVER) {
    const driverProfile = await getDriverProfileForUser(user.id);

    if (!driverProfile || order.driverId !== driverProfile.id) {
      throw new ForbiddenError('You are not assigned to this order');
    }

    return;
  }

  assertOrderAccess(order, user);
};

const updateDriverAvailability = async (driverId: string | null, status: DriverStatus): Promise<void> => {
  if (!driverId) {
    return;
  }

  await prisma.driverProfile.update({ where: { id: driverId }, data: { status } });
};

export const listOrders = async (user: RequestUser, query: { page: number; limit: number; status?: OrderStatus }) => {
  const where: Record<string, unknown> = {};

  if (query.status) {
    where.status = query.status;
  }

  if (user.role === UserRole.CUSTOMER) {
    where.customerId = user.id;
  } else if (user.role === UserRole.DRIVER) {
    const driverProfile = await getDriverProfileForUser(user.id);
    where.driverId = driverProfile?.id ?? '__none__';
  }

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    skip: (query.page - 1) * query.limit,
    take: query.limit,
  });

  const data = await Promise.all(orders.map((order) => hydrateOrder(order)));
  return { page: query.page, limit: query.limit, data };
};

export const getOrder = async (user: RequestUser, orderId: string) => {
  const order = await getOrderByIdOrThrow(orderId);
  await enforceRoleScopedAccess(order, user);
  return hydrateOrder(order);
};

export const createOrder = async (customerId: string, input: OrderCreateInput) => {
  const [pickupAddress, dropoffAddress, yearlyOrders] = await Promise.all([
    getCustomerAddress(customerId, input.pickupAddressId),
    getCustomerAddress(customerId, input.dropoffAddressId),
    prisma.order.findMany({
      where: {
        createdAt: {
          gte: new Date(new Date().getFullYear(), 0, 1),
          lt: new Date(new Date().getFullYear() + 1, 0, 1),
        },
      },
    }),
  ]);

  const distanceKm = input.distanceKm;

  const pricing = await estimatePrice({
    vehicleTypeId: input.vehicleTypeId,
    distanceKm,
    inventoryType: input.inventoryType,
    pickupFloor: pickupAddress.floor,
    dropoffFloor: dropoffAddress.floor,
    pickupHasElevator: pickupAddress.hasElevator,
    dropoffHasElevator: dropoffAddress.hasElevator,
    needsPacking: input.needsPacking,
    needsAssembly: input.needsAssembly,
    extraHelpers: input.extraHelpers,
    needsPackingMaterials: input.needsPackingMaterials,
    needsStorage: input.needsStorage,
    promoCode: input.promoCode,
    surgeMultiplier: input.surgeMultiplier,
  });

  const order = await prisma.order.create({
    data: {
      orderNumber: generateOrderNumber(yearlyOrders.length),
      customerId,
      driverId: null,
      vehicleTypeId: input.vehicleTypeId,
      pickupAddressId: input.pickupAddressId,
      dropoffAddressId: input.dropoffAddressId,
      scheduledDate: input.scheduledDate,
      timeSlot: input.timeSlot,
      inventoryType: input.inventoryType,
      needsPacking: input.needsPacking ?? false,
      needsAssembly: input.needsAssembly ?? false,
      extraHelpers: input.extraHelpers ?? 0,
      needsPackingMaterials: input.needsPackingMaterials ?? false,
      needsStorage: input.needsStorage ?? false,
      specialInstructions: input.specialInstructions,
      basePrice: pricing.basePrice,
      extrasPrice: pricing.extrasPrice,
      floorCharge: pricing.floorCharge,
      distanceCharge: pricing.distanceCharge,
      surgeMultiplier: pricing.surgeMultiplier,
      discount: pricing.discount,
      totalPrice: pricing.total,
      promoCodeId: pricing.promoCodeId,
      status: OrderStatus.PENDING,
      paymentStatus: PaymentStatus.PENDING,
      paymentMethod: null,
    },
  });

  for (const item of input.items ?? []) {
    await prisma.orderItem.create({
      data: {
        orderId: order.id,
        name: item.name,
        quantity: item.quantity,
        category: item.category,
        notes: item.notes,
      },
    });
  }

  await createTrackingEvent(order, { status: OrderStatus.PENDING, note: 'Order created' });
  return hydrateOrder(order);
};

export const updateOrder = async (user: RequestUser, orderId: string, input: OrderUpdateInput) => {
  const order = await getOrderByIdOrThrow(orderId);
  await enforceRoleScopedAccess(order, user);

  if (order.status !== OrderStatus.PENDING) {
    throw new BadRequestError('Only pending orders can be updated');
  }

  const pickupAddress = input.pickupAddressId ? await getCustomerAddress(order.customerId, input.pickupAddressId) : await getCustomerAddress(order.customerId, order.pickupAddressId);
  const dropoffAddress = input.dropoffAddressId ? await getCustomerAddress(order.customerId, input.dropoffAddressId) : await getCustomerAddress(order.customerId, order.dropoffAddressId);

  const pricing = await estimatePrice({
    vehicleTypeId: input.vehicleTypeId ?? order.vehicleTypeId,
    distanceKm: input.distanceKm ?? 10,
    inventoryType: input.inventoryType ?? order.inventoryType,
    pickupFloor: pickupAddress.floor,
    dropoffFloor: dropoffAddress.floor,
    pickupHasElevator: pickupAddress.hasElevator,
    dropoffHasElevator: dropoffAddress.hasElevator,
    needsPacking: input.needsPacking ?? order.needsPacking,
    needsAssembly: input.needsAssembly ?? order.needsAssembly,
    extraHelpers: input.extraHelpers ?? order.extraHelpers,
    needsPackingMaterials: input.needsPackingMaterials ?? order.needsPackingMaterials,
    needsStorage: input.needsStorage ?? order.needsStorage,
    promoCode: input.promoCode ?? undefined,
    surgeMultiplier: input.surgeMultiplier ?? order.surgeMultiplier,
  });

  const updatedOrder = await prisma.order.update({
    where: { id: order.id },
    data: {
      vehicleTypeId: input.vehicleTypeId ?? order.vehicleTypeId,
      pickupAddressId: input.pickupAddressId ?? order.pickupAddressId,
      dropoffAddressId: input.dropoffAddressId ?? order.dropoffAddressId,
      scheduledDate: input.scheduledDate ?? order.scheduledDate,
      timeSlot: input.timeSlot ?? order.timeSlot,
      inventoryType: input.inventoryType ?? order.inventoryType,
      needsPacking: input.needsPacking ?? order.needsPacking,
      needsAssembly: input.needsAssembly ?? order.needsAssembly,
      extraHelpers: input.extraHelpers ?? order.extraHelpers,
      needsPackingMaterials: input.needsPackingMaterials ?? order.needsPackingMaterials,
      needsStorage: input.needsStorage ?? order.needsStorage,
      specialInstructions: input.specialInstructions ?? order.specialInstructions,
      basePrice: pricing.basePrice,
      extrasPrice: pricing.extrasPrice,
      floorCharge: pricing.floorCharge,
      distanceCharge: pricing.distanceCharge,
      surgeMultiplier: pricing.surgeMultiplier,
      discount: pricing.discount,
      totalPrice: pricing.total,
      promoCodeId: pricing.promoCodeId,
      paymentMethod: input.paymentMethod ?? order.paymentMethod,
    },
  });

  return hydrateOrder(updatedOrder);
};

export const confirmOrder = async (user: RequestUser, orderId: string, paymentMethod: string) => {
  const order = await getOrderByIdOrThrow(orderId);
  await enforceRoleScopedAccess(order, user);
  ensureTransitionAllowed(order.status, OrderStatus.CONFIRMED);

  const updatedOrder = await prisma.order.update({
    where: { id: order.id },
    data: {
      status: OrderStatus.CONFIRMED,
      confirmedAt: new Date(),
      paymentMethod,
    },
  });

  const existingPayment = await prisma.payment.findFirst({ where: { orderId: order.id } });

  if (existingPayment) {
    await prisma.payment.update({
      where: { id: existingPayment.id },
      data: {
        method: paymentMethod,
        amount: updatedOrder.totalPrice,
        status: PaymentStatus.PENDING,
      },
    });
  } else {
    await prisma.payment.create({
      data: {
        orderId: order.id,
        amount: updatedOrder.totalPrice,
        currency: 'AED',
        method: paymentMethod,
        status: PaymentStatus.PENDING,
      },
    });
  }

  await createTrackingEvent(updatedOrder, { status: OrderStatus.CONFIRMED, note: 'Order confirmed' });
  return hydrateOrder(updatedOrder);
};

export const assignDriver = async (orderId: string, driverId: string) => {
  const [order, driver] = await Promise.all([
    getOrderByIdOrThrow(orderId),
    prisma.driverProfile.findUnique({ where: { id: driverId } }),
  ]);

  if (!driver) {
    throw new NotFoundError('Driver not found');
  }

  const updatedOrder = await prisma.order.update({
    where: { id: order.id },
    data: {
      driverId,
      status: order.status === OrderStatus.PENDING ? OrderStatus.CONFIRMED : order.status,
    },
  });

  await updateDriverAvailability(driver.id, DriverStatus.BUSY);
  await createTrackingEvent(updatedOrder, { status: updatedOrder.status, note: 'Driver assigned' });
  return hydrateOrder(updatedOrder);
};

export const cancelOrder = async (user: RequestUser, orderId: string, reason: string) => {
  const order = await getOrderByIdOrThrow(orderId);
  await enforceRoleScopedAccess(order, user);
  ensureTransitionAllowed(order.status, OrderStatus.CANCELLED);

  const updatedOrder = await prisma.order.update({
    where: { id: order.id },
    data: {
      status: OrderStatus.CANCELLED,
      cancelledAt: new Date(),
      cancelReason: reason,
    },
  });

  await updateDriverAvailability(order.driverId, DriverStatus.ONLINE);
  await createTrackingEvent(updatedOrder, { status: OrderStatus.CANCELLED, note: reason });
  return hydrateOrder(updatedOrder);
};

export const updateOrderStatus = async (user: RequestUser, orderId: string, input: TrackingUpdateInput) => {
  const order = await getOrderByIdOrThrow(orderId);
  await enforceRoleScopedAccess(order, user);
  ensureTransitionAllowed(order.status, input.status);

  const updateData: Record<string, unknown> = { status: input.status };

  if (input.status === OrderStatus.IN_TRANSIT && !order.startedAt) {
    updateData.startedAt = new Date();
  }

  if (input.status === OrderStatus.COMPLETED) {
    updateData.completedAt = new Date();
    updateData.paymentStatus = PaymentStatus.CAPTURED;
  }

  if (input.status === OrderStatus.REFUNDED) {
    updateData.paymentStatus = PaymentStatus.REFUNDED;
  }

  const updatedOrder = await prisma.order.update({ where: { id: order.id }, data: updateData });

  if (input.status === OrderStatus.COMPLETED) {
    await updateDriverAvailability(order.driverId, DriverStatus.ONLINE);
  }

  await createTrackingEvent(updatedOrder, input);
  return hydrateOrder(updatedOrder);
};

export const getTracking = async (user: RequestUser, orderId: string): Promise<TrackingEvent[]> => {
  const order = await getOrderByIdOrThrow(orderId);
  await enforceRoleScopedAccess(order, user);
  return prisma.trackingEvent.findMany({ where: { orderId }, orderBy: { createdAt: 'asc' } });
};

export const rateOrder = async (
  user: RequestUser,
  orderId: string,
  input: { stars: number; tags: string[]; comment?: string | null; tipAmount?: number | null }
) => {
  const order = await getOrderByIdOrThrow(orderId);
  await enforceRoleScopedAccess(order, user);

  if (order.status !== OrderStatus.COMPLETED) {
    throw new BadRequestError('Only completed orders can be rated');
  }

  if (!order.driverId) {
    throw new BadRequestError('Order does not have an assigned driver');
  }

  const existingRating = await prisma.rating.findFirst({ where: { orderId } });

  if (existingRating) {
    throw new BadRequestError('This order has already been rated');
  }

  const rating = await prisma.rating.create({
    data: {
      orderId,
      customerId: order.customerId,
      driverId: order.driverId,
      stars: input.stars,
      tags: input.tags,
      comment: input.comment,
      tipAmount: input.tipAmount,
    },
  });

  const driverRatings = await prisma.rating.findMany({ where: { driverId: order.driverId } });
  const averageRating = driverRatings.length === 0
    ? input.stars
    : driverRatings.reduce((sum, item) => sum + item.stars, 0) / driverRatings.length;

  await prisma.driverProfile.update({
    where: { id: order.driverId },
    data: {
      rating: averageRating,
      totalTrips: driverRatings.length,
    },
  });

  if ((input.tipAmount ?? 0) > 0) {
    await prisma.earning.create({
      data: {
        driverProfileId: order.driverId,
        orderId,
        amount: input.tipAmount,
        type: 'tip',
      },
    });
  }

  return rating;
};
