import type { NextFunction, Request, Response } from 'express';

import { prisma } from '../config/index.js';
import { ForbiddenError, UnauthorizedError } from '../utils/errors.js';
import { verifyAccessToken } from '../utils/jwt.js';
import type { RequestUser } from '../types/index.js';
import { UserRole, UserStatus } from '../../generated/prisma/index.js';

const buildRequestUser = (input: {
  id: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  name: string | null;
  email: string | null;
}): RequestUser => ({
  id: input.id,
  phone: input.phone,
  role: input.role,
  status: input.status,
  name: input.name,
  email: input.email,
});

export const verifyToken = async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith('Bearer ')) {
      throw new UnauthorizedError('Missing bearer token');
    }

    const token = authorization.slice(7).trim();
    const payload = verifyAccessToken(token);
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });

    if (!user) {
      throw new UnauthorizedError('User not found for provided token');
    }

    if (user.status === UserStatus.BLOCKED) {
      throw new ForbiddenError('Your account is blocked');
    }

    req.user = buildRequestUser(user);
    next();
  } catch (error) {
    next(error);
  }
};

export const requireRole = (...roles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError('Authentication required'));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(new ForbiddenError('You do not have access to this resource'));
      return;
    }

    next();
  };
};
