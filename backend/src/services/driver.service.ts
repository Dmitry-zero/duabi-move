import {
  DocumentStatus,
  DriverStatus,
  UserRole,
  UserStatus,
  type DriverProfile,
  type User,
  type Vehicle,
} from '../../generated/prisma/index.js';

import { prisma } from '../config/index.js';
import type { DriverCreateInput, DriverSummary, DriverUpdateInput } from '../types/index.js';
import { ConflictError, NotFoundError } from '../utils/errors.js';

const hydrateVehicle = async (vehicleId: string | null) => {
  if (!vehicleId) return null;
  const vehicle = await prisma.vehicle.findUnique({
    where: { id: vehicleId },
    include: { vehicleType: true },
  });
  return vehicle;
};

const toDriverSummary = async (profile: DriverProfile): Promise<DriverSummary> => {
  const user = await prisma.user.findUnique({ where: { id: profile.userId } });
  const vehicle = await hydrateVehicle(profile.vehicleId);
  const docs = await prisma.driverDocument.findMany({
    where: { driverProfileId: profile.id },
    select: { id: true, type: true, status: true, expiresAt: true },
  });

  if (!user) {
    throw new NotFoundError('Driver user not found');
  }

  return {
    ...profile,
    user: {
      id: user.id,
      name: user.name,
      phone: user.phone,
      email: user.email,
    },
    vehicle: vehicle ?? null,
    documents: docs.map((d) => ({ id: String(d.id), type: String(d.type), status: String(d.status), expiresAt: d.expiresAt as Date | null })),
  };
};

const createOrUpgradeDriverUser = async (payload: DriverCreateInput): Promise<User> => {
  const existingUser = await prisma.user.findUnique({ where: { phone: payload.phone } });

  if (!existingUser) {
    return prisma.user.create({
      data: {
        phone: payload.phone,
        email: payload.email,
        name: payload.name,
        role: UserRole.DRIVER,
        status: UserStatus.ACTIVE,
      },
    });
  }

  if (existingUser.role !== UserRole.DRIVER && existingUser.role !== UserRole.CUSTOMER) {
    throw new ConflictError('This user cannot be converted into a driver');
  }

  return prisma.user.update({
    where: { id: existingUser.id },
    data: {
      email: payload.email ?? existingUser.email,
      name: payload.name,
      role: UserRole.DRIVER,
      status: UserStatus.ACTIVE,
    },
  });
};

export const listDrivers = async () => {
  const profiles = await prisma.driverProfile.findMany({ orderBy: { createdAt: 'desc' } });
  return Promise.all(profiles.map((profile) => toDriverSummary(profile)));
};

export const getDriver = async (driverId: string) => {
  const profile = await prisma.driverProfile.findUnique({ where: { id: driverId } });

  if (!profile) {
    throw new NotFoundError('Driver not found');
  }

  return toDriverSummary(profile);
};

export const createDriver = async (payload: DriverCreateInput) => {
  const user = await createOrUpgradeDriverUser(payload);
  const existingProfile = await prisma.driverProfile.findFirst({ where: { userId: user.id } });

  if (existingProfile) {
    throw new ConflictError('Driver profile already exists for this user');
  }

  const profile = await prisma.driverProfile.create({
    data: {
      userId: user.id,
      licenseNumber: payload.licenseNumber,
      licenseExpiry: payload.licenseExpiry,
      tradeLicense: payload.tradeLicense,
      status: payload.status ?? DriverStatus.OFFLINE,
      documentStatus: payload.documentStatus ?? DocumentStatus.PENDING,
      vehicleId: payload.vehicleId,
    },
  });

  return toDriverSummary(profile);
};

export const updateDriver = async (driverId: string, payload: DriverUpdateInput) => {
  const profile = await prisma.driverProfile.findUnique({ where: { id: driverId } });

  if (!profile) {
    throw new NotFoundError('Driver not found');
  }

  const user = await prisma.user.findUnique({ where: { id: profile.userId } });

  if (!user) {
    throw new NotFoundError('Driver user not found');
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      name: payload.name ?? user.name,
      phone: payload.phone ?? user.phone,
      email: payload.email ?? user.email,
    },
  });

  const updatedProfile = await prisma.driverProfile.update({
    where: { id: driverId },
    data: {
      licenseNumber: payload.licenseNumber ?? profile.licenseNumber,
      licenseExpiry: payload.licenseExpiry ?? profile.licenseExpiry,
      tradeLicense: payload.tradeLicense ?? profile.tradeLicense,
      status: payload.status ?? profile.status,
      documentStatus: payload.documentStatus ?? profile.documentStatus,
      vehicleId: payload.vehicleId ?? profile.vehicleId,
      currentLat: payload.currentLat ?? profile.currentLat,
      currentLng: payload.currentLng ?? profile.currentLng,
    },
  });

  return toDriverSummary(updatedProfile);
};

export const deactivateDriver = async (driverId: string) => {
  const profile = await prisma.driverProfile.findUnique({ where: { id: driverId } });

  if (!profile) {
    throw new NotFoundError('Driver not found');
  }

  await prisma.driverProfile.update({
    where: { id: driverId },
    data: { status: DriverStatus.OFFLINE },
  });

  await prisma.user.update({
    where: { id: profile.userId },
    data: { status: UserStatus.BLOCKED },
  });
};
