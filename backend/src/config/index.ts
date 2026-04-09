import 'dotenv/config';

import { z } from 'zod';
import type { Server as SocketIOServer } from 'socket.io';

import { PrismaClient } from '../../generated/prisma/index.js';
import type { SocketStore } from '../types/index.js';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  CORS_ORIGIN: z.string().default('*'),
  JWT_ACCESS_SECRET: z.string().min(16).default('dubai-move-access-secret'),
  JWT_REFRESH_SECRET: z.string().min(16).default('dubai-move-refresh-secret'),
  ACCESS_TOKEN_TTL: z.string().default('15m'),
  REFRESH_TOKEN_TTL: z.string().default('7d'),
  OTP_EXPIRY_MINUTES: z.coerce.number().int().positive().default(5),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  throw new Error(`Invalid environment configuration: ${parsedEnv.error.message}`);
}

export const env = parsedEnv.data;

const globalState = globalThis as typeof globalThis & { prisma?: PrismaClient } & SocketStore;

export const prisma = globalState.prisma ?? new PrismaClient();

if (env.NODE_ENV !== 'production') {
  globalState.prisma = prisma;
}

export const setSocketServer = (io: SocketIOServer): void => {
  globalState.io = io;
};

export const getSocketServer = (): SocketIOServer | undefined => {
  return globalState.io;
};
