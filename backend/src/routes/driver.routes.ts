import { Router } from 'express';

import { UserRole } from '../../generated/prisma/index.js';
import { requireRole, verifyToken } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createDriver, deactivateDriver, getDriver, listDrivers, updateDriver } from '../services/driver.service.js';
import { driverCreateSchema, driverIdParamSchema, driverUpdateSchema } from '../validators/common.validator.js';

const router = Router();

router.use(verifyToken, requireRole(UserRole.ADMIN));

router.get('/', async (_req, res) => {
  const drivers = await listDrivers();
  res.json({ success: true, data: drivers });
});

router.post('/', validate({ body: driverCreateSchema }), async (req, res) => {
  const payload = driverCreateSchema.parse(req.body);
  const driver = await createDriver(payload);
  res.status(201).json({ success: true, data: driver });
});

router.get('/:driverId', validate({ params: driverIdParamSchema }), async (req, res) => {
  const params = driverIdParamSchema.parse(req.params);
  const driver = await getDriver(params.driverId);
  res.json({ success: true, data: driver });
});

router.patch('/:driverId', validate({ params: driverIdParamSchema, body: driverUpdateSchema }), async (req, res) => {
  const params = driverIdParamSchema.parse(req.params);
  const payload = driverUpdateSchema.parse(req.body);
  const driver = await updateDriver(params.driverId, payload);
  res.json({ success: true, data: driver });
});

router.delete('/:driverId', validate({ params: driverIdParamSchema }), async (req, res) => {
  const params = driverIdParamSchema.parse(req.params);
  await deactivateDriver(params.driverId);
  res.status(204).send();
});

export default router;
