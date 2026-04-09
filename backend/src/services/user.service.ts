import type { User } from '../../generated/prisma/index.js';

import { prisma } from '../config/index.js';
import type { AddressInput } from '../types/index.js';
import { NotFoundError } from '../utils/errors.js';

const sanitizeUser = (user: User) => ({
  id: user.id,
  phone: user.phone,
  email: user.email,
  name: user.name,
  avatar: user.avatar,
  role: user.role,
  status: user.status,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const getProfile = async (userId: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) {
    throw new NotFoundError('User not found');
  }

  return sanitizeUser(user);
};

export const updateProfile = async (userId: string, payload: { name?: string | null; email?: string | null; avatar?: string | null }) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) {
    throw new NotFoundError('User not found');
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      name: payload.name ?? user.name,
      email: payload.email ?? user.email,
      avatar: payload.avatar ?? user.avatar,
    },
  });

  return sanitizeUser(updatedUser);
};

export const listAddresses = async (userId: string) => {
  return prisma.address.findMany({ where: { userId }, orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }] });
};

export const createAddress = async (userId: string, payload: AddressInput) => {
  if (payload.isDefault) {
    await prisma.address.updateMany({ where: { userId }, data: { isDefault: false } });
  }

  return prisma.address.create({
    data: {
      userId,
      label: payload.label,
      addressLine: payload.addressLine,
      area: payload.area,
      building: payload.building,
      apartment: payload.apartment,
      floor: payload.floor,
      hasElevator: payload.hasElevator ?? false,
      parkingInfo: payload.parkingInfo,
      lat: payload.lat,
      lng: payload.lng,
      isDefault: payload.isDefault ?? false,
    },
  });
};

export const updateAddress = async (userId: string, addressId: string, payload: Partial<AddressInput>) => {
  const address = await prisma.address.findUnique({ where: { id: addressId } });

  if (!address || address.userId !== userId) {
    throw new NotFoundError('Address not found');
  }

  if (payload.isDefault) {
    await prisma.address.updateMany({ where: { userId }, data: { isDefault: false } });
  }

  return prisma.address.update({
    where: { id: addressId },
    data: {
      label: payload.label ?? address.label,
      addressLine: payload.addressLine ?? address.addressLine,
      area: payload.area ?? address.area,
      building: payload.building ?? address.building,
      apartment: payload.apartment ?? address.apartment,
      floor: payload.floor ?? address.floor,
      hasElevator: payload.hasElevator ?? address.hasElevator,
      parkingInfo: payload.parkingInfo ?? address.parkingInfo,
      lat: payload.lat ?? address.lat,
      lng: payload.lng ?? address.lng,
      isDefault: payload.isDefault ?? address.isDefault,
    },
  });
};

export const deleteAddress = async (userId: string, addressId: string) => {
  const address = await prisma.address.findUnique({ where: { id: addressId } });

  if (!address || address.userId !== userId) {
    throw new NotFoundError('Address not found');
  }

  await prisma.address.delete({ where: { id: addressId } });
};
