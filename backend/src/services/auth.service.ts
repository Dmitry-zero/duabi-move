import { randomInt } from 'node:crypto';

import { prisma } from '../config/index.js';
import { UserRole, UserStatus, type User } from '../../generated/prisma/index.js';
import type { RequestUser } from '../types/index.js';
import { ConflictError, UnauthorizedError } from '../utils/errors.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt.js';

const buildRequestUser = (user: User): RequestUser => ({
  id: user.id,
  phone: user.phone,
  role: user.role,
  status: user.status,
  name: user.name,
  email: user.email,
});

const generateOtpCode = (): string => {
  return randomInt(0, 1_000_000).toString().padStart(6, '0');
};

const issueTokens = (user: User) => {
  const requestUser = buildRequestUser(user);
  return {
    accessToken: signAccessToken(requestUser),
    refreshToken: signRefreshToken(requestUser),
    user: requestUser,
  };
};

const upsertCustomer = async (payload: { phone: string; name?: string; email?: string }): Promise<User> => {
  const existingUser = await prisma.user.findUnique({ where: { phone: payload.phone } });

  if (!existingUser) {
    return prisma.user.create({
      data: {
        phone: payload.phone,
        name: payload.name,
        email: payload.email,
        role: UserRole.CUSTOMER,
        status: UserStatus.PENDING_VERIFICATION,
      },
    });
  }

  if (payload.email && existingUser.email && existingUser.email !== payload.email) {
    throw new ConflictError('This phone number is already registered with a different email');
  }

  return prisma.user.update({
    where: { id: existingUser.id },
    data: {
      name: payload.name ?? existingUser.name,
      email: payload.email ?? existingUser.email,
      status: existingUser.status === UserStatus.BLOCKED ? UserStatus.BLOCKED : UserStatus.PENDING_VERIFICATION,
    },
  });
};

export const requestOtp = async (payload: { phone: string; name?: string; email?: string }) => {
  await upsertCustomer(payload);

  const code = generateOtpCode();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  await prisma.otpCode.create({
    data: {
      phone: payload.phone,
      code,
      expiresAt,
      verified: false,
    },
  });

  const result: { phone: string; expiresAt: Date; debugOtp?: string } = {
    phone: payload.phone,
    expiresAt,
  };

  if (process.env.NODE_ENV !== 'production') {
    result.debugOtp = code;
  }

  return result;
};

export const verifyOtpAndLogin = async (payload: { phone: string; code: string; name?: string; email?: string }) => {
  const otpRecord = await prisma.otpCode.findFirst({
    where: {
      phone: payload.phone,
      code: payload.code,
      verified: false,
    },
    orderBy: { createdAt: 'desc' },
  });

  if (!otpRecord || otpRecord.expiresAt < new Date()) {
    throw new UnauthorizedError('OTP is invalid or expired');
  }

  await prisma.otpCode.update({
    where: { id: otpRecord.id },
    data: { verified: true },
  });

  const user = await upsertCustomer(payload);
  const verifiedUser = await prisma.user.update({
    where: { id: user.id },
    data: {
      status: UserStatus.ACTIVE,
      name: payload.name ?? user.name,
      email: payload.email ?? user.email,
    },
  });

  return issueTokens(verifiedUser);
};

export const adminLogin = async (email: string, password: string) => {
  const user = await prisma.user.findFirst({
    where: {
      email,
      role: { in: [UserRole.ADMIN, UserRole.SUPPORT] },
      status: UserStatus.ACTIVE,
    },
  });

  if (!user) {
    throw new UnauthorizedError('Invalid admin credentials');
  }

  if (password !== 'admin123' && process.env.NODE_ENV !== 'production') {
    throw new UnauthorizedError('Invalid admin credentials');
  }

  return issueTokens(user);
};

export const refreshAccessToken = async (refreshToken: string) => {
  const payload = verifyRefreshToken(refreshToken);
  const user = await prisma.user.findUnique({ where: { id: payload.sub } });

  if (!user || user.status !== UserStatus.ACTIVE) {
    throw new UnauthorizedError('Unable to refresh session');
  }

  return issueTokens(user);
};
