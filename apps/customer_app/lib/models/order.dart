enum OrderStatus {
  pending,
  confirmed,
  driverEnRoute,
  atPickup,
  loading,
  inTransit,
  atDropoff,
  unloading,
  completed,
  cancelled,
  refunded;

  static OrderStatus fromString(String value) {
    const map = {
      'PENDING': OrderStatus.pending,
      'CONFIRMED': OrderStatus.confirmed,
      'DRIVER_EN_ROUTE': OrderStatus.driverEnRoute,
      'AT_PICKUP': OrderStatus.atPickup,
      'LOADING': OrderStatus.loading,
      'IN_TRANSIT': OrderStatus.inTransit,
      'AT_DROPOFF': OrderStatus.atDropoff,
      'UNLOADING': OrderStatus.unloading,
      'COMPLETED': OrderStatus.completed,
      'CANCELLED': OrderStatus.cancelled,
      'REFUNDED': OrderStatus.refunded,
    };
    return map[value] ?? OrderStatus.pending;
  }

  String toApiString() {
    const map = {
      OrderStatus.pending: 'PENDING',
      OrderStatus.confirmed: 'CONFIRMED',
      OrderStatus.driverEnRoute: 'DRIVER_EN_ROUTE',
      OrderStatus.atPickup: 'AT_PICKUP',
      OrderStatus.loading: 'LOADING',
      OrderStatus.inTransit: 'IN_TRANSIT',
      OrderStatus.atDropoff: 'AT_DROPOFF',
      OrderStatus.unloading: 'UNLOADING',
      OrderStatus.completed: 'COMPLETED',
      OrderStatus.cancelled: 'CANCELLED',
      OrderStatus.refunded: 'REFUNDED',
    };
    return map[this]!;
  }
}

enum InventoryType {
  studio,
  oneBr,
  twoBr,
  threeBr,
  fourBrPlus,
  custom;

  static InventoryType fromString(String value) {
    const map = {
      'STUDIO': InventoryType.studio,
      'ONE_BR': InventoryType.oneBr,
      'TWO_BR': InventoryType.twoBr,
      'THREE_BR': InventoryType.threeBr,
      'FOUR_BR_PLUS': InventoryType.fourBrPlus,
      'CUSTOM': InventoryType.custom,
    };
    return map[value] ?? InventoryType.studio;
  }

  String toApiString() {
    const map = {
      InventoryType.studio: 'STUDIO',
      InventoryType.oneBr: 'ONE_BR',
      InventoryType.twoBr: 'TWO_BR',
      InventoryType.threeBr: 'THREE_BR',
      InventoryType.fourBrPlus: 'FOUR_BR_PLUS',
      InventoryType.custom: 'CUSTOM',
    };
    return map[this]!;
  }
}

enum TimeSlot {
  asap,
  morning,
  afternoon,
  evening;

  static TimeSlot fromString(String value) {
    const map = {
      'ASAP': TimeSlot.asap,
      'MORNING': TimeSlot.morning,
      'AFTERNOON': TimeSlot.afternoon,
      'EVENING': TimeSlot.evening,
    };
    return map[value] ?? TimeSlot.asap;
  }

  String toApiString() {
    const map = {
      TimeSlot.asap: 'ASAP',
      TimeSlot.morning: 'MORNING',
      TimeSlot.afternoon: 'AFTERNOON',
      TimeSlot.evening: 'EVENING',
    };
    return map[this]!;
  }
}

class OrderAddress {
  final String id;
  final String addressLine;
  final String? area;
  final String? building;
  final String? apartment;
  final int? floor;
  final bool hasElevator;
  final String? parkingInfo;
  final double? lat;
  final double? lng;

  const OrderAddress({
    required this.id,
    required this.addressLine,
    this.area,
    this.building,
    this.apartment,
    this.floor,
    this.hasElevator = false,
    this.parkingInfo,
    this.lat,
    this.lng,
  });

  factory OrderAddress.fromJson(Map<String, dynamic> json) {
    return OrderAddress(
      id: json['id'] as String,
      addressLine: json['addressLine'] as String,
      area: json['area'] as String?,
      building: json['building'] as String?,
      apartment: json['apartment'] as String?,
      floor: json['floor'] as int?,
      hasElevator: (json['hasElevator'] as bool?) ?? false,
      parkingInfo: json['parkingInfo'] as String?,
      lat: (json['lat'] as num?)?.toDouble(),
      lng: (json['lng'] as num?)?.toDouble(),
    );
  }

  Map<String, dynamic> toJson() => {
    'id': id, 'addressLine': addressLine, 'area': area, 'building': building,
    'apartment': apartment, 'floor': floor, 'hasElevator': hasElevator,
    'parkingInfo': parkingInfo, 'lat': lat, 'lng': lng,
  };
}

class OrderExtras {
  final bool needsPacking;
  final bool needsAssembly;
  final int extraHelpers;
  final bool needsPackingMaterials;
  final bool needsStorage;

  const OrderExtras({
    this.needsPacking = false,
    this.needsAssembly = false,
    this.extraHelpers = 0,
    this.needsPackingMaterials = false,
    this.needsStorage = false,
  });

  factory OrderExtras.fromJson(Map<String, dynamic> json) {
    return OrderExtras(
      needsPacking: (json['needsPacking'] as bool?) ?? false,
      needsAssembly: (json['needsAssembly'] as bool?) ?? false,
      extraHelpers: (json['extraHelpers'] as int?) ?? 0,
      needsPackingMaterials: (json['needsPackingMaterials'] as bool?) ?? false,
      needsStorage: (json['needsStorage'] as bool?) ?? false,
    );
  }

  Map<String, dynamic> toJson() => {
    'needsPacking': needsPacking, 'needsAssembly': needsAssembly,
    'extraHelpers': extraHelpers, 'needsPackingMaterials': needsPackingMaterials,
    'needsStorage': needsStorage,
  };
}

class PriceBreakdown {
  final double basePrice;
  final double extrasPrice;
  final double floorCharge;
  final double distanceCharge;
  final double surgeMultiplier;
  final double discount;
  final double totalPrice;

  const PriceBreakdown({
    required this.basePrice,
    this.extrasPrice = 0,
    this.floorCharge = 0,
    this.distanceCharge = 0,
    this.surgeMultiplier = 1,
    this.discount = 0,
    required this.totalPrice,
  });

  factory PriceBreakdown.fromJson(Map<String, dynamic> json) {
    return PriceBreakdown(
      basePrice: (json['basePrice'] as num).toDouble(),
      extrasPrice: (json['extrasPrice'] as num?)?.toDouble() ?? 0,
      floorCharge: (json['floorCharge'] as num?)?.toDouble() ?? 0,
      distanceCharge: (json['distanceCharge'] as num?)?.toDouble() ?? 0,
      surgeMultiplier: (json['surgeMultiplier'] as num?)?.toDouble() ?? 1,
      discount: (json['discount'] as num?)?.toDouble() ?? 0,
      totalPrice: (json['totalPrice'] as num).toDouble(),
    );
  }

  Map<String, dynamic> toJson() => {
    'basePrice': basePrice, 'extrasPrice': extrasPrice, 'floorCharge': floorCharge,
    'distanceCharge': distanceCharge, 'surgeMultiplier': surgeMultiplier,
    'discount': discount, 'totalPrice': totalPrice,
  };
}

class VehicleType {
  final String id;
  final String name;
  final double capacityCbm;
  final double maxWeight;
  final double basePrice;
  final double pricePerKm;
  final String? description;
  final String? icon;

  const VehicleType({
    required this.id,
    required this.name,
    required this.capacityCbm,
    required this.maxWeight,
    required this.basePrice,
    required this.pricePerKm,
    this.description,
    this.icon,
  });

  factory VehicleType.fromJson(Map<String, dynamic> json) {
    return VehicleType(
      id: json['id'] as String,
      name: json['name'] as String,
      capacityCbm: (json['capacityCbm'] as num).toDouble(),
      maxWeight: (json['maxWeight'] as num).toDouble(),
      basePrice: (json['basePrice'] as num).toDouble(),
      pricePerKm: (json['pricePerKm'] as num).toDouble(),
      description: json['description'] as String?,
      icon: json['icon'] as String?,
    );
  }

  Map<String, dynamic> toJson() => {
    'id': id, 'name': name, 'capacityCbm': capacityCbm, 'maxWeight': maxWeight,
    'basePrice': basePrice, 'pricePerKm': pricePerKm, 'description': description, 'icon': icon,
  };
}

class DriverInfo {
  final String id;
  final String name;
  final String phone;
  final String? avatar;
  final double rating;
  final String? vehiclePlate;
  final String? vehicleType;

  const DriverInfo({
    required this.id,
    required this.name,
    required this.phone,
    this.avatar,
    this.rating = 0,
    this.vehiclePlate,
    this.vehicleType,
  });

  factory DriverInfo.fromJson(Map<String, dynamic> json) {
    return DriverInfo(
      id: json['id'] as String,
      name: json['name'] as String,
      phone: json['phone'] as String,
      avatar: json['avatar'] as String?,
      rating: (json['rating'] as num?)?.toDouble() ?? 0,
      vehiclePlate: json['vehiclePlate'] as String?,
      vehicleType: json['vehicleType'] as String?,
    );
  }

  Map<String, dynamic> toJson() => {
    'id': id, 'name': name, 'phone': phone, 'avatar': avatar,
    'rating': rating, 'vehiclePlate': vehiclePlate, 'vehicleType': vehicleType,
  };
}

class Order {
  final String id;
  final String orderNumber;
  final OrderStatus status;
  final OrderAddress pickupAddress;
  final OrderAddress dropoffAddress;
  final DateTime scheduledDate;
  final TimeSlot timeSlot;
  final InventoryType inventoryType;
  final OrderExtras extras;
  final VehicleType vehicleType;
  final PriceBreakdown pricing;
  final DriverInfo? driver;
  final String? paymentMethod;
  final String? specialInstructions;
  final DateTime createdAt;
  final DateTime? completedAt;

  const Order({
    required this.id,
    required this.orderNumber,
    required this.status,
    required this.pickupAddress,
    required this.dropoffAddress,
    required this.scheduledDate,
    required this.timeSlot,
    required this.inventoryType,
    required this.extras,
    required this.vehicleType,
    required this.pricing,
    this.driver,
    this.paymentMethod,
    this.specialInstructions,
    required this.createdAt,
    this.completedAt,
  });

  factory Order.fromJson(Map<String, dynamic> json) {
    return Order(
      id: json['id'] as String,
      orderNumber: json['orderNumber'] as String,
      status: OrderStatus.fromString(json['status'] as String),
      pickupAddress: OrderAddress.fromJson(json['pickupAddress'] as Map<String, dynamic>),
      dropoffAddress: OrderAddress.fromJson(json['dropoffAddress'] as Map<String, dynamic>),
      scheduledDate: DateTime.parse(json['scheduledDate'] as String),
      timeSlot: TimeSlot.fromString(json['timeSlot'] as String),
      inventoryType: InventoryType.fromString(json['inventoryType'] as String),
      extras: OrderExtras.fromJson(json['extras'] as Map<String, dynamic>),
      vehicleType: VehicleType.fromJson(json['vehicleType'] as Map<String, dynamic>),
      pricing: PriceBreakdown.fromJson(json['pricing'] as Map<String, dynamic>),
      driver: json['driver'] != null ? DriverInfo.fromJson(json['driver'] as Map<String, dynamic>) : null,
      paymentMethod: json['paymentMethod'] as String?,
      specialInstructions: json['specialInstructions'] as String?,
      createdAt: DateTime.parse(json['createdAt'] as String),
      completedAt: json['completedAt'] != null ? DateTime.parse(json['completedAt'] as String) : null,
    );
  }

  Map<String, dynamic> toJson() => {
    'id': id, 'orderNumber': orderNumber, 'status': status.toApiString(),
    'pickupAddress': pickupAddress.toJson(), 'dropoffAddress': dropoffAddress.toJson(),
    'scheduledDate': scheduledDate.toIso8601String(), 'timeSlot': timeSlot.toApiString(),
    'inventoryType': inventoryType.toApiString(), 'extras': extras.toJson(),
    'vehicleType': vehicleType.toJson(), 'pricing': pricing.toJson(),
    'driver': driver?.toJson(), 'paymentMethod': paymentMethod,
    'specialInstructions': specialInstructions, 'createdAt': createdAt.toIso8601String(),
    'completedAt': completedAt?.toIso8601String(),
  };
}
