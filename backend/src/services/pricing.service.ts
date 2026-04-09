import {
  DiscountType,
  InventoryType,
  type PricingRule,
  type PromoCode,
  type VehicleType,
} from '../../generated/prisma/index.js';

import { prisma } from '../config/index.js';
import type { PriceEstimateBreakdown, PriceEstimateInput } from '../types/index.js';
import { BadRequestError, NotFoundError } from '../utils/errors.js';

const inventoryMultipliers: Record<InventoryType, number> = {
  [InventoryType.STUDIO]: 1,
  [InventoryType.ONE_BR]: 1.2,
  [InventoryType.TWO_BR]: 1.5,
  [InventoryType.THREE_BR]: 1.9,
  [InventoryType.FOUR_BR_PLUS]: 2.4,
  [InventoryType.CUSTOM]: 1.6,
};

const fallbackRuleValues: Record<string, number> = {
  per_floor: 25,
  per_helper_hour: 75,
  packing_per_room: 140,
  assembly_per_item: 60,
  packing_materials: 80,
  storage: 250,
  surge: 1,
};

const roundMoney = (value: number): number => {
  return Math.round(value * 100) / 100;
};

const getRuleValue = (rules: PricingRule[], type: string): number => {
  return rules.find((rule) => rule.type === type)?.value ?? fallbackRuleValues[type] ?? 0;
};

const calculateFloorCharge = (floor: number | null | undefined, hasElevator: boolean, perFloorRate: number): number => {
  if (!floor || floor <= 0 || hasElevator) {
    return 0;
  }

  return floor * perFloorRate;
};

const validatePromoCode = (promo: PromoCode | null, subtotal: number): PromoCode | null => {
  if (!promo) {
    return null;
  }

  const now = new Date();

  if (!promo.isActive || promo.validFrom > now || promo.validUntil < now) {
    throw new BadRequestError('Promo code is not active');
  }

  if (promo.usageLimit !== null && promo.usedCount >= promo.usageLimit) {
    throw new BadRequestError('Promo code usage limit has been reached');
  }

  if (promo.minOrderValue !== null && subtotal < promo.minOrderValue) {
    throw new BadRequestError(`Promo code requires a minimum order of AED ${promo.minOrderValue}`);
  }

  return promo;
};

const calculateDiscount = (promo: PromoCode | null, subtotal: number): number => {
  if (!promo) {
    return 0;
  }

  if (promo.discountType === DiscountType.FIXED) {
    return Math.min(promo.discountValue, subtotal);
  }

  const calculatedDiscount = subtotal * (promo.discountValue / 100);
  const cappedDiscount = promo.maxDiscount !== null ? Math.min(calculatedDiscount, promo.maxDiscount) : calculatedDiscount;
  return Math.min(cappedDiscount, subtotal);
};

export const getVehicleTypes = async (): Promise<VehicleType[]> => {
  return prisma.vehicleType.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } });
};

export const estimatePrice = async (input: PriceEstimateInput): Promise<PriceEstimateBreakdown & { promoCodeId: string | null }> => {
  const vehicleType = await prisma.vehicleType.findUnique({ where: { id: input.vehicleTypeId } });

  if (!vehicleType || !vehicleType.isActive) {
    throw new NotFoundError('Vehicle type not found');
  }

  const rules = await prisma.pricingRule.findMany({ where: { isActive: true } });
  const promo = input.promoCode
    ? await prisma.promoCode.findFirst({ where: { code: input.promoCode.trim().toUpperCase() } })
    : null;

  const inventoryMultiplier = inventoryMultipliers[input.inventoryType];
  const basePrice = vehicleType.basePrice * inventoryMultiplier;
  const distanceCharge = input.distanceKm * vehicleType.pricePerKm;
  const floorRate = getRuleValue(rules, 'per_floor');
  const floorCharge = calculateFloorCharge(input.pickupFloor, Boolean(input.pickupHasElevator), floorRate)
    + calculateFloorCharge(input.dropoffFloor, Boolean(input.dropoffHasElevator), floorRate);

  let extrasPrice = 0;
  const lineItems: Array<{ label: string; amount: number }> = [
    { label: `${vehicleType.name} base price`, amount: roundMoney(basePrice) },
    { label: `Distance charge (${input.distanceKm} km)`, amount: roundMoney(distanceCharge) },
  ];

  if (floorCharge > 0) {
    lineItems.push({ label: 'Floor handling surcharge', amount: roundMoney(floorCharge) });
  }

  if (input.needsPacking) {
    const packingCharge = getRuleValue(rules, 'packing_per_room') * inventoryMultiplier;
    extrasPrice += packingCharge;
    lineItems.push({ label: 'Packing service', amount: roundMoney(packingCharge) });
  }

  if (input.needsAssembly) {
    const assemblyCharge = getRuleValue(rules, 'assembly_per_item') * inventoryMultiplier;
    extrasPrice += assemblyCharge;
    lineItems.push({ label: 'Furniture assembly support', amount: roundMoney(assemblyCharge) });
  }

  if ((input.extraHelpers ?? 0) > 0) {
    const helpersCharge = (input.extraHelpers ?? 0) * getRuleValue(rules, 'per_helper_hour');
    extrasPrice += helpersCharge;
    lineItems.push({ label: `${input.extraHelpers} extra helper(s)`, amount: roundMoney(helpersCharge) });
  }

  if (input.needsPackingMaterials) {
    const materialsCharge = getRuleValue(rules, 'packing_materials');
    extrasPrice += materialsCharge;
    lineItems.push({ label: 'Packing materials', amount: roundMoney(materialsCharge) });
  }

  if (input.needsStorage) {
    const storageCharge = getRuleValue(rules, 'storage');
    extrasPrice += storageCharge;
    lineItems.push({ label: 'Short-term storage', amount: roundMoney(storageCharge) });
  }

  const rawSubtotal = basePrice + distanceCharge + floorCharge + extrasPrice;
  const surgeMultiplier = input.surgeMultiplier ?? getRuleValue(rules, 'surge') ?? 1;
  const subtotal = rawSubtotal * surgeMultiplier;
  const validPromo = validatePromoCode(promo, subtotal);
  const discount = calculateDiscount(validPromo, subtotal);
  const total = Math.max(subtotal - discount, 0);

  if (surgeMultiplier > 1) {
    lineItems.push({ label: `Demand surge x${surgeMultiplier}`, amount: roundMoney(subtotal - rawSubtotal) });
  }

  if (discount > 0) {
    lineItems.push({ label: `Promo discount (${validPromo?.code ?? 'applied'})`, amount: roundMoney(-discount) });
  }

  return {
    currency: 'AED',
    vehicleType,
    basePrice: roundMoney(basePrice),
    distanceCharge: roundMoney(distanceCharge),
    floorCharge: roundMoney(floorCharge),
    extrasPrice: roundMoney(extrasPrice),
    surgeMultiplier,
    subtotal: roundMoney(subtotal),
    discount: roundMoney(discount),
    total: roundMoney(total),
    appliedPromoCode: validPromo?.code ?? null,
    promoCodeId: validPromo?.id ?? null,
    lineItems,
  };
};
