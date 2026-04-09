import { Router } from 'express';

import { OrderStatus, UserRole } from '../../generated/prisma/index.js';
import { prisma } from '../config/index.js';
import { requireRole, verifyToken } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { customerIdParamSchema, customerListQuerySchema, customerUpdateSchema, reportQuerySchema } from '../validators/common.validator.js';
import { NotFoundError } from '../utils/errors.js';

const router = Router();

router.use(verifyToken, requireRole(UserRole.ADMIN));

router.get('/dashboard', async (_req, res) => {
  const [orders, users, drivers, tickets] = await Promise.all([
    prisma.order.findMany({}),
    prisma.user.findMany({}),
    prisma.driverProfile.findMany({}),
    prisma.supportTicket.findMany({}),
  ]);

  const completedOrders = orders.filter((order) => order.status === OrderStatus.COMPLETED);
  const totalRevenue = completedOrders.reduce((sum, order) => sum + order.totalPrice, 0);

  res.json({
    success: true,
    data: {
      totalOrders: orders.length,
      activeCustomers: users.filter((user) => user.role === UserRole.CUSTOMER).length,
      activeDrivers: drivers.length,
      openTickets: tickets.filter((ticket) => ticket.status !== 'CLOSED').length,
      totalRevenue,
      completionRate: orders.length === 0 ? 0 : completedOrders.length / orders.length,
    },
  });
});

router.get('/reports', validate({ query: reportQuerySchema }), async (req, res) => {
  const query = reportQuerySchema.parse(req.query);
  const orders = await prisma.order.findMany({
    where: {
      createdAt: {
        gte: query.startDate,
        lte: query.endDate,
      },
    },
  });

  const revenue = orders.reduce((sum, order) => sum + order.totalPrice, 0);
  const statusBreakdown = orders.reduce<Record<string, number>>((accumulator, order) => {
    accumulator[order.status] = (accumulator[order.status] ?? 0) + 1;
    return accumulator;
  }, {});

  res.json({
    success: true,
    data: {
      period: query,
      orders: orders.length,
      revenue,
      averageOrderValue: orders.length === 0 ? 0 : revenue / orders.length,
      statusBreakdown,
    },
  });
});

router.get('/customers', validate({ query: customerListQuerySchema }), async (req, res) => {
  const query = customerListQuerySchema.parse(req.query);
  const customers = await prisma.user.findMany({
    where: {
      role: UserRole.CUSTOMER,
      ...(query.search
        ? {
            OR: [
              { name: { contains: query.search, mode: 'insensitive' } },
              { phone: { contains: query.search } },
              { email: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: 'desc' },
    skip: (query.page - 1) * query.limit,
    take: query.limit,
  });

  const enriched = await Promise.all(customers.map(async (c) => {
    const orders = await prisma.order.findMany({
      where: { customerId: c.id },
      select: { totalPrice: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
    return {
      ...c,
      ordersCount: orders.length,
      totalSpent: orders.reduce((sum, o) => sum + o.totalPrice, 0),
      lastOrderDate: orders[0]?.createdAt ?? null,
    };
  }));

  res.json({ success: true, data: { page: query.page, limit: query.limit, data: enriched } });
});

router.get('/customers/:customerId', validate({ params: customerIdParamSchema }), async (req, res) => {
  const params = customerIdParamSchema.parse(req.params);
  const [customer, orders, tickets] = await Promise.all([
    prisma.user.findUnique({ where: { id: params.customerId } }),
    prisma.order.findMany({ where: { customerId: params.customerId }, orderBy: { createdAt: 'desc' } }),
    prisma.supportTicket.findMany({ where: { userId: params.customerId }, orderBy: { createdAt: 'desc' } }),
  ]);

  if (!customer) {
    throw new NotFoundError('Customer not found');
  }

  res.json({ success: true, data: { customer, orders, tickets } });
});

router.patch('/customers/:customerId', validate({ params: customerIdParamSchema, body: customerUpdateSchema }), async (req, res) => {
  const params = customerIdParamSchema.parse(req.params);
  const payload = customerUpdateSchema.parse(req.body);
  const existingCustomer = await prisma.user.findUnique({ where: { id: params.customerId } });

  if (!existingCustomer) {
    throw new NotFoundError('Customer not found');
  }

  const customer = await prisma.user.update({
    where: { id: params.customerId },
    data: {
      name: payload.name ?? existingCustomer.name,
      email: payload.email ?? existingCustomer.email,
      status: payload.status ?? existingCustomer.status,
    },
  });

  res.json({ success: true, data: customer });
});

export default router;
