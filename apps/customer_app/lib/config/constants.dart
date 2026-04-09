class AppConstants {
  static const String appName = 'Dubai Move';
  static const String appTagline = 'Moving made easy';
  static const String currency = 'AED';
  static const String countryCode = '+971';
  static const String apiBaseUrl = 'http://localhost:4000/api';
  static const String wsUrl = 'http://localhost:4000';

  // Time slots
  static const Map<String, String> timeSlots = {
    'ASAP': 'As soon as possible',
    'MORNING': '8:00 AM - 12:00 PM',
    'AFTERNOON': '12:00 PM - 5:00 PM',
    'EVENING': '5:00 PM - 9:00 PM',
  };

  // Inventory presets with estimated items
  static const Map<String, Map<String, dynamic>> inventoryPresets = {
    'STUDIO': {
      'label': 'Studio',
      'description': 'Up to 15 items',
      'estimatedItems': 15,
      'icon': '🏠',
    },
    'ONE_BR': {
      'label': '1 Bedroom',
      'description': '15-30 items',
      'estimatedItems': 25,
      'icon': '🏡',
    },
    'TWO_BR': {
      'label': '2 Bedrooms',
      'description': '30-50 items',
      'estimatedItems': 40,
      'icon': '🏘️',
    },
    'THREE_BR': {
      'label': '3 Bedrooms',
      'description': '50-80 items',
      'estimatedItems': 65,
      'icon': '🏰',
    },
    'FOUR_BR_PLUS': {
      'label': '4+ Bedrooms',
      'description': '80+ items',
      'estimatedItems': 100,
      'icon': '🏛️',
    },
    'CUSTOM': {
      'label': 'Custom',
      'description': 'Select items manually',
      'estimatedItems': 0,
      'icon': '📦',
    },
  };

  // Order statuses with display labels
  static const Map<String, String> orderStatuses = {
    'PENDING': 'Pending',
    'CONFIRMED': 'Confirmed',
    'DRIVER_EN_ROUTE': 'Driver on the way',
    'AT_PICKUP': 'Driver arrived',
    'LOADING': 'Loading your items',
    'IN_TRANSIT': 'On the move',
    'AT_DROPOFF': 'Arrived at destination',
    'UNLOADING': 'Unloading',
    'COMPLETED': 'Completed',
    'CANCELLED': 'Cancelled',
  };
}
