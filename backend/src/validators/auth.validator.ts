import { z } from 'zod';

import { phoneSchema } from './common.validator.js';

export const registerSchema = z.object({
  phone: phoneSchema,
  name: z.string().trim().min(2).max(120).optional(),
  email: z.email().optional(),
});

export const loginSchema = z.object({
  phone: phoneSchema,
});

export const verifyOtpSchema = z.object({
  phone: phoneSchema,
  code: z.string().regex(/^\d{6}$/, 'OTP must be a 6-digit code'),
  name: z.string().trim().min(2).max(120).optional(),
  email: z.email().optional(),
});

export const adminLoginSchema = z.object({
  email: z.email(),
  password: z.string().min(4),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(10),
});
