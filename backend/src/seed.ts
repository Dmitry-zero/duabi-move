import { PrismaClient, UserRole, UserStatus, DriverStatus, DocumentStatus, DiscountType } from '../generated/prisma/index.js';

const prisma = new PrismaClient();

async function seed() {
  console.log('Seeding database...');

  const admin = await prisma.user.create({
    data: {
      phone: '+971501000001',
      email: 'admin@dubaimove.ae',
      name: 'Admin User',
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
    },
  });

  const support = await prisma.user.create({
    data: {
      phone: '+971501000002',
      email: 'support@dubaimove.ae',
      name: 'Support Agent',
      role: UserRole.SUPPORT,
      status: UserStatus.ACTIVE,
    },
  });

  const customers = await Promise.all([
    prisma.user.create({ data: { phone: '+971501234567', email: 'john@email.com', name: 'John Smith', role: UserRole.CUSTOMER, status: UserStatus.ACTIVE } }),
    prisma.user.create({ data: { phone: '+971501234568', email: 'sarah@email.com', name: 'Sarah Johnson', role: UserRole.CUSTOMER, status: UserStatus.ACTIVE } }),
    prisma.user.create({ data: { phone: '+971501234569', email: 'michael@email.com', name: 'Michael Brown', role: UserRole.CUSTOMER, status: UserStatus.ACTIVE } }),
    prisma.user.create({ data: { phone: '+971501234570', email: 'emma@email.com', name: 'Emma Wilson', role: UserRole.CUSTOMER, status: UserStatus.ACTIVE } }),
    prisma.user.create({ data: { phone: '+971501234571', email: 'ahmed@email.com', name: 'Ahmed Hassan', role: UserRole.CUSTOMER, status: UserStatus.ACTIVE } }),
  ]);

  const driverUsers = await Promise.all([
    prisma.user.create({ data: { phone: '+971509000001', name: 'Mohammed Ali', role: UserRole.DRIVER, status: UserStatus.ACTIVE } }),
    prisma.user.create({ data: { phone: '+971509000002', name: 'Raju Sharma', role: UserRole.DRIVER, status: UserStatus.ACTIVE } }),
    prisma.user.create({ data: { phone: '+971509000003', name: 'Carlos Rivera', role: UserRole.DRIVER, status: UserStatus.ACTIVE } }),
    prisma.user.create({ data: { phone: '+971509000004', name: 'Samuel Okonkwo', role: UserRole.DRIVER, status: UserStatus.ACTIVE } }),
  ]);

  const vehicleTypes = await Promise.all([
    prisma.vehicleType.create({ data: { name: 'Pickup Truck', capacityCbm: 3, maxWeight: 500, basePrice: 199, pricePerKm: 3, description: 'Small moves, few items', sortOrder: 1 } }),
    prisma.vehicleType.create({ data: { name: '3-Ton Truck', capacityCbm: 15, maxWeight: 3000, basePrice: 499, pricePerKm: 5, description: 'Studio & 1BR apartments', sortOrder: 2 } }),
    prisma.vehicleType.create({ data: { name: '7-Ton Truck', capacityCbm: 30, maxWeight: 7000, basePrice: 799, pricePerKm: 7, description: '2-3BR apartments', sortOrder: 3 } }),
    prisma.vehicleType.create({ data: { name: '10-Ton Truck', capacityCbm: 45, maxWeight: 10000, basePrice: 1199, pricePerKm: 9, description: '3BR+ & villas', sortOrder: 4 } }),
  ]);

  const vehicles = await Promise.all([
    prisma.vehicle.create({ data: { vehicleTypeId: vehicleTypes[1]!.id, plateNumber: 'DXB-A-12345', make: 'Isuzu', model: 'NPR', year: 2023, color: 'White' } }),
    prisma.vehicle.create({ data: { vehicleTypeId: vehicleTypes[2]!.id, plateNumber: 'DXB-B-67890', make: 'Mitsubishi', model: 'Canter', year: 2022, color: 'White' } }),
    prisma.vehicle.create({ data: { vehicleTypeId: vehicleTypes[1]!.id, plateNumber: 'DXB-C-11111', make: 'Hino', model: '300', year: 2024, color: 'Blue' } }),
    prisma.vehicle.create({ data: { vehicleTypeId: vehicleTypes[3]!.id, plateNumber: 'DXB-D-22222', make: 'MAN', model: 'TGL', year: 2023, color: 'White' } }),
  ]);

  await Promise.all(driverUsers.map((user, i) =>
    prisma.driverProfile.create({
      data: {
        userId: user.id,
        licenseNumber: `DL-${100 + i}`,
        status: DriverStatus.ONLINE,
        documentStatus: DocumentStatus.APPROVED,
        rating: 4.5 + (i * 0.1),
        totalTrips: 50 + (i * 20),
        vehicleId: vehicles[i]!.id,
      },
    })
  ));

  await Promise.all([
    prisma.pricingRule.create({ data: { name: 'Floor charge (no elevator)', type: 'per_floor', value: 25, isActive: true } }),
    prisma.pricingRule.create({ data: { name: 'Helper per hour', type: 'per_helper_hour', value: 50, isActive: true } }),
    prisma.pricingRule.create({ data: { name: 'Packing per room', type: 'packing_per_room', value: 100, isActive: true } }),
    prisma.pricingRule.create({ data: { name: 'Assembly per item', type: 'assembly_per_item', value: 50, isActive: true } }),
    prisma.pricingRule.create({ data: { name: 'Packing materials', type: 'packing_materials', value: 100, isActive: true } }),
    prisma.pricingRule.create({ data: { name: 'Storage per day', type: 'storage_per_day', value: 300, isActive: true } }),
  ]);

  await prisma.promoCode.create({
    data: {
      code: 'WELCOME50',
      discountType: DiscountType.PERCENTAGE,
      discountValue: 50,
      maxDiscount: 200,
      usageLimit: 1000,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
  });

  await Promise.all(customers.map((customer) =>
    prisma.address.create({
      data: {
        userId: customer.id,
        label: 'Home',
        addressLine: `${Math.floor(Math.random() * 200) + 1} Street, Dubai`,
        area: ['Dubai Marina', 'Business Bay', 'JLT', 'Downtown Dubai', 'JBR'][Math.floor(Math.random() * 5)],
        building: `Tower ${Math.floor(Math.random() * 50) + 1}`,
        apartment: `${Math.floor(Math.random() * 2000) + 100}`,
        floor: Math.floor(Math.random() * 40) + 1,
        hasElevator: true,
        isDefault: true,
        lat: 25.0657 + (Math.random() * 0.1),
        lng: 55.1713 + (Math.random() * 0.1),
      },
    })
  ));

  console.log('Seed complete.');
  console.log(`  Admin: ${admin.phone}`);
  console.log(`  Support: ${support.phone}`);
  console.log(`  Customers: ${customers.length}`);
  console.log(`  Drivers: ${driverUsers.length}`);
  console.log(`  Vehicle types: ${vehicleTypes.length}`);
}

seed()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
