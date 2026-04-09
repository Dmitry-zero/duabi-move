class User {
  final String id;
  final String phone;
  final String? email;
  final String? name;
  final String? avatar;
  final DateTime createdAt;

  const User({
    required this.id,
    required this.phone,
    this.email,
    this.name,
    this.avatar,
    required this.createdAt,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['id'] as String,
      phone: json['phone'] as String,
      email: json['email'] as String?,
      name: json['name'] as String?,
      avatar: json['avatar'] as String?,
      createdAt: DateTime.parse(json['createdAt'] as String),
    );
  }

  Map<String, dynamic> toJson() => {
    'id': id, 'phone': phone, 'email': email, 'name': name,
    'avatar': avatar, 'createdAt': createdAt.toIso8601String(),
  };
}

class SavedAddress {
  final String id;
  final String? label;
  final String addressLine;
  final String? area;
  final String? building;
  final String? apartment;
  final int? floor;
  final bool hasElevator;
  final String? parkingInfo;
  final double? lat;
  final double? lng;
  final bool isDefault;

  const SavedAddress({
    required this.id,
    this.label,
    required this.addressLine,
    this.area,
    this.building,
    this.apartment,
    this.floor,
    this.hasElevator = false,
    this.parkingInfo,
    this.lat,
    this.lng,
    this.isDefault = false,
  });

  factory SavedAddress.fromJson(Map<String, dynamic> json) {
    return SavedAddress(
      id: json['id'] as String,
      label: json['label'] as String?,
      addressLine: json['addressLine'] as String,
      area: json['area'] as String?,
      building: json['building'] as String?,
      apartment: json['apartment'] as String?,
      floor: json['floor'] as int?,
      hasElevator: (json['hasElevator'] as bool?) ?? false,
      parkingInfo: json['parkingInfo'] as String?,
      lat: (json['lat'] as num?)?.toDouble(),
      lng: (json['lng'] as num?)?.toDouble(),
      isDefault: (json['isDefault'] as bool?) ?? false,
    );
  }

  Map<String, dynamic> toJson() => {
    'id': id, 'label': label, 'addressLine': addressLine, 'area': area,
    'building': building, 'apartment': apartment, 'floor': floor,
    'hasElevator': hasElevator, 'parkingInfo': parkingInfo, 'lat': lat,
    'lng': lng, 'isDefault': isDefault,
  };
}
