import 'api_service.dart';

class OrderService {
  final ApiService _api;

  OrderService(this._api);

  Future<Map<String, dynamic>> getEstimate({
    required String pickupAddressId,
    required String dropoffAddressId,
    required String vehicleTypeId,
    required String inventoryType,
    bool needsPacking = false,
    bool needsAssembly = false,
    int extraHelpers = 0,
    int? pickupFloor,
    int? dropoffFloor,
    String? promoCode,
  }) async {
    final response = await _api.post('/pricing/estimate', data: {
      'pickupAddressId': pickupAddressId,
      'dropoffAddressId': dropoffAddressId,
      'vehicleTypeId': vehicleTypeId,
      'inventoryType': inventoryType,
      'needsPacking': needsPacking,
      'needsAssembly': needsAssembly,
      'extraHelpers': extraHelpers,
      'pickupFloor': pickupFloor,
      'dropoffFloor': dropoffFloor,
      'promoCode': promoCode,
    });
    return (response.data as Map<String, dynamic>)['data'] as Map<String, dynamic>;
  }

  Future<Map<String, dynamic>> createOrder(Map<String, dynamic> orderData) async {
    final response = await _api.post('/orders', data: orderData);
    return (response.data as Map<String, dynamic>)['data'] as Map<String, dynamic>;
  }

  Future<List<dynamic>> getOrders({int page = 1, int limit = 20}) async {
    final response = await _api.get('/orders', queryParams: {
      'page': page,
      'limit': limit,
    });
    return ((response.data as Map<String, dynamic>)['data'] as Map<String, dynamic>)['orders'] as List<dynamic>;
  }

  Future<Map<String, dynamic>> getOrder(String id) async {
    final response = await _api.get('/orders/$id');
    return (response.data as Map<String, dynamic>)['data'] as Map<String, dynamic>;
  }

  Future<void> cancelOrder(String id, {String? reason}) async {
    await _api.post('/orders/$id/cancel', data: {
      if (reason != null) 'reason': reason,
    });
  }

  Future<void> rateOrder(String id, {
    required int stars,
    List<String>? tags,
    String? comment,
    double? tipAmount,
  }) async {
    await _api.post('/orders/$id/rate', data: {
      'stars': stars,
      'tags': tags,
      'comment': comment,
      'tipAmount': tipAmount,
    });
  }

  Future<List<dynamic>> getVehicleTypes() async {
    final response = await _api.get('/pricing/vehicle-types');
    return (response.data as Map<String, dynamic>)['data'] as List<dynamic>;
  }
}
