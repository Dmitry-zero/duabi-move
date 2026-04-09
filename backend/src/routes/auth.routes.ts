import { Router } from 'express';

import { loginSchema, refreshTokenSchema, registerSchema, verifyOtpSchema, adminLoginSchema } from '../validators/auth.validator.js';
import { validate } from '../middleware/validate.js';
import { adminLogin, refreshAccessToken, requestOtp, verifyOtpAndLogin } from '../services/auth.service.js';

const router = Router();

router.post('/register', validate({ body: registerSchema }), async (req, res) => {
  const payload = registerSchema.parse(req.body);
  const result = await requestOtp(payload);

  res.status(201).json({
    success: true,
    data: {
      message: 'OTP generated successfully',
      ...result,
    },
  });
});

router.post('/login', validate({ body: loginSchema }), async (req, res) => {
  const payload = loginSchema.parse(req.body);
  const result = await requestOtp(payload);

  res.json({
    success: true,
    data: {
      message: 'OTP generated successfully',
      ...result,
    },
  });
});

router.post('/verify-otp', validate({ body: verifyOtpSchema }), async (req, res) => {
  const payload = verifyOtpSchema.parse(req.body);
  const result = await verifyOtpAndLogin(payload);

  res.json({
    success: true,
    data: result,
  });
});

router.post('/admin-login', validate({ body: adminLoginSchema }), async (req, res) => {
  const payload = adminLoginSchema.parse(req.body);
  const result = await adminLogin(payload.email, payload.password);

  res.json({
    success: true,
    data: result,
  });
});

router.post('/refresh-token', validate({ body: refreshTokenSchema }), async (req, res) => {
  const payload = refreshTokenSchema.parse(req.body);
  const result = await refreshAccessToken(payload.refreshToken);

  res.json({
    success: true,
    data: result,
  });
});

export default router;
