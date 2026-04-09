import { Router } from 'express';

import { validate } from '../middleware/validate.js';
import { estimatePrice, getVehicleTypes } from '../services/pricing.service.js';
import { estimatePricingSchema } from '../validators/order.validator.js';

const router = Router();

router.get('/vehicle-types', async (_req, res) => {
  const vehicleTypes = await getVehicleTypes();
  res.json({ success: true, data: vehicleTypes });
});

router.post('/estimate', validate({ body: estimatePricingSchema }), async (req, res) => {
  const payload = estimatePricingSchema.parse(req.body);
  const estimate = await estimatePrice(payload);
  res.json({ success: true, data: estimate });
});

export default router;
