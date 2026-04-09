import { Router } from 'express';

import { verifyToken } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createAddress, deleteAddress, getProfile, listAddresses, updateAddress, updateProfile } from '../services/user.service.js';
import { addressIdParamSchema, addressInputSchema, updateProfileSchema } from '../validators/common.validator.js';

const router = Router();

router.use(verifyToken);

router.get('/me', async (req, res) => {
  const profile = await getProfile(req.user!.id);
  res.json({ success: true, data: profile });
});

router.patch('/me', validate({ body: updateProfileSchema }), async (req, res) => {
  const payload = updateProfileSchema.parse(req.body);
  const profile = await updateProfile(req.user!.id, payload);
  res.json({ success: true, data: profile });
});

router.get('/me/addresses', async (req, res) => {
  const addresses = await listAddresses(req.user!.id);
  res.json({ success: true, data: addresses });
});

router.post('/me/addresses', validate({ body: addressInputSchema }), async (req, res) => {
  const payload = addressInputSchema.parse(req.body);
  const address = await createAddress(req.user!.id, payload);
  res.status(201).json({ success: true, data: address });
});

router.patch('/me/addresses/:addressId', validate({ params: addressIdParamSchema, body: addressInputSchema.partial() }), async (req, res) => {
  const params = addressIdParamSchema.parse(req.params);
  const payload = addressInputSchema.partial().parse(req.body);
  const address = await updateAddress(req.user!.id, params.addressId, payload);
  res.json({ success: true, data: address });
});

router.delete('/me/addresses/:addressId', validate({ params: addressIdParamSchema }), async (req, res) => {
  const params = addressIdParamSchema.parse(req.params);
  await deleteAddress(req.user!.id, params.addressId);
  res.status(204).send();
});

export default router;
