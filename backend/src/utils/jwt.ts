import jwt, { type SignOptions } from 'jsonwebtoken';

import { env } from '../config/index.js';
import type { AuthTokenPayload, RequestUser } from '../types/index.js';
import { UnauthorizedError } from './errors.js';

const isTokenPayload = (value: string | jwt.JwtPayload): value is jwt.JwtPayload & AuthTokenPayload => {
  return typeof value !== 'string' && typeof value.sub === 'string' && typeof value.phone === 'string' && typeof value.role === 'string' && typeof value.type === 'string';
};

const buildTokenPayload = (user: RequestUser, type: 'access' | 'refresh'): AuthTokenPayload => ({
  sub: user.id,
  phone: user.phone,
  role: user.role,
  type,
});

export const signAccessToken = (user: RequestUser): string => {
  const expiresIn: SignOptions['expiresIn'] = env.ACCESS_TOKEN_TTL as SignOptions['expiresIn'];
  return jwt.sign(buildTokenPayload(user, 'access'), env.JWT_ACCESS_SECRET, { expiresIn });
};

export const signRefreshToken = (user: RequestUser): string => {
  const expiresIn: SignOptions['expiresIn'] = env.REFRESH_TOKEN_TTL as SignOptions['expiresIn'];
  return jwt.sign(buildTokenPayload(user, 'refresh'), env.JWT_REFRESH_SECRET, { expiresIn });
};

export const verifyAccessToken = (token: string): AuthTokenPayload => {
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);

  if (!isTokenPayload(decoded) || decoded.type !== 'access') {
    throw new UnauthorizedError('Invalid access token');
  }

  return decoded;
};

export const verifyRefreshToken = (token: string): AuthTokenPayload => {
  const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET);

  if (!isTokenPayload(decoded) || decoded.type !== 'refresh') {
    throw new UnauthorizedError('Invalid refresh token');
  }

  return decoded;
};
