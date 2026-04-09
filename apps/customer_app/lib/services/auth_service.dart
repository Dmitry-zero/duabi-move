import 'api_service.dart';

class AuthService {
  final ApiService _api;

  AuthService(this._api);

  Future<void> requestOtp(String phone) async {
    await _api.post('/auth/register', data: {'phone': phone});
  }

  Future<Map<String, dynamic>> verifyOtp(String phone, String code) async {
    final response = await _api.post('/auth/verify-otp', data: {
      'phone': phone,
      'code': code,
    });
    final data = response.data as Map<String, dynamic>;
    final result = data['data'] as Map<String, dynamic>;
    _api.setToken(result['accessToken'] as String);
    return result;
  }

  Future<Map<String, dynamic>> refreshToken(String refreshToken) async {
    final response = await _api.post('/auth/refresh-token', data: {
      'refreshToken': refreshToken,
    });
    final data = response.data as Map<String, dynamic>;
    final result = data['data'] as Map<String, dynamic>;
    _api.setToken(result['accessToken'] as String);
    return result;
  }

  void logout() {
    _api.clearToken();
  }
}
