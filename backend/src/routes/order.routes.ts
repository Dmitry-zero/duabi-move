import { Router } from 'express';

import { UserRole } from '../../generated/prisma/index.js';
import { requireRole, verifyToken } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  assignDriver,
  cancelOrder,
  confirmOrder,
  createOrder,
  getOrder,
  getTracking,
  listOrders,
  rateOrder,
  updateOrder,
  updateOrderStatus,
} from '../services/order.service.js';
import {
  assignDriverSchema,
  cancelOrderSchema,
  confirmOrderSchema,
  createOrderSchema,
  orderIdParamSchema,
  orderListQuerySchema,
  rateOrderSchema,
  updateOrderSchema,
  updateOrderStatusSchema,
} from '../validators/order.validator.js';

const router = Router();

router.use(verifyToken);

router.get('/', validate({ query: orderListQuerySchema }), async (req, res) => {
  const query = orderListQuerySchema.parse(req.query);
  const orders = await listOrders(req.user!, query);
  res.json({ success: true, data: orders });
});

router.post('/', validate({ body: createOrderSchema }), async (req, res) => {
  const payload = createOrderSchema.parse(req.body);
  const order = await createOrder(req.user!.id, payload);
  res.status(201).json({ success: true, data: order });
});

router.get('/:orderId', validate({ params: orderIdParamSchema }), async (req, res) => {
  const params = orderIdParamSchema.parse(req.params);
  const order = await getOrder(req.user!, params.orderId);
  res.json({ success: true, data: order });
});

router.patch('/:orderId', validate({ params: orderIdParamSchema, body: updateOrderSchema }), async (req, res) => {
  const params = orderIdParamSchema.parse(req.params);
  const payload = updateOrderSchema.parse(req.body);
  const order = await updateOrder(req.user!, params.orderId, payload);
  res.json({ success: true, data: order });
});

router.post('/:orderId/confirm', validate({ params: orderIdParamSchema, body: confirmOrderSchema }), async (req, res) => {
  const params = orderIdParamSchema.parse(req.params);
  const payload = confirmOrderSchema.parse(req.body);
  const order = await confirmOrder(req.user!, params.orderId, payload.paymentMethod);
  res.json({ success: true, data: order });
});

router.post('/:orderId/assign-driver', requireRole(UserRole.ADMIN, UserRole.SUPPORT), validate({ params: orderIdParamSchema, body: assignDriverSchema }), async (req, res) => {
  const params = orderIdParamSchema.parse(req.params);
  const payload = assignDriverSchema.parse(req.body);
  const order = await assignDriver(params.orderId, payload.driverId);
  res.json({ success: true, data: order });
});

router.patch('/:orderId/status', requireRole(UserRole.ADMIN, UserRole.SUPPORT, UserRole.DRIVER), validate({ params: orderIdParamSchema, body: updateOrderStatusSchema }), async (req, res) => {
  const params = orderIdParamSchema.parse(req.params);
  const payload = updateOrderStatusSchema.parse(req.body);
  const order = await updateOrderStatus(req.user!, params.orderId, payload);
  res.json({ success: true, data: order });
});

router.post('/:orderId/cancel', validate({ params: orderIdParamSchema, body: cancelOrderSchema }), async (req, res) => {
  const params = orderIdParamSchema.parse(req.params);
  const payload = cancelOrderSchema.parse(req.body);
  const order = await cancelOrder(req.user!, params.orderId, payload.reason);
  res.json({ success: true, data: order });
});

router.post('/:orderId/rate', validate({ params: orderIdParamSchema, body: rateOrderSchema }), async (req, res) => {
  const params = orderIdParamSchema.parse(req.params);
  const payload = rateOrderSchema.parse(req.body);
  const rating = await rateOrder(req.user!, params.orderId, payload);
  res.status(201).json({ success: true, data: rating });
});

router.get('/:orderId/tracking', validate({ params: orderIdParamSchema }), async (req, res) => {
  const params = orderIdParamSchema.parse(req.params);
  const tracking = await getTracking(req.user!, params.orderId);
  res.json({ success: true, data: tracking });
});

export default router;
