import { Router } from 'express';

import adminRoutes from './admin.routes.js';
import authRoutes from './auth.routes.js';
import driverRoutes from './driver.routes.js';
import orderRoutes from './order.routes.js';
import pricingRoutes from './pricing.routes.js';
import supportRoutes from './support.routes.js';
import userRoutes from './user.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/orders', orderRoutes);
router.use('/pricing', pricingRoutes);
router.use('/drivers', driverRoutes);
router.use('/admin', adminRoutes);
router.use('/support', supportRoutes);

export default router;
