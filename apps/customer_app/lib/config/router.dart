import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../screens/auth/welcome_screen.dart';
import '../screens/auth/login_screen.dart';
import '../screens/auth/otp_screen.dart';
import '../screens/home/home_screen.dart';
import '../screens/booking/pickup_screen.dart';
import '../screens/booking/dropoff_screen.dart';
import '../screens/booking/schedule_screen.dart';
import '../screens/booking/inventory_screen.dart';
import '../screens/booking/extras_screen.dart';
import '../screens/booking/vehicle_screen.dart';
import '../screens/booking/summary_screen.dart';
import '../screens/booking/confirmation_screen.dart';
import '../screens/tracking/tracking_screen.dart';
import '../screens/booking/rating_screen.dart';
import '../screens/profile/profile_screen.dart';
import '../screens/profile/order_history_screen.dart';
import '../screens/common/main_shell.dart';

final routerProvider = Provider<GoRouter>((ref) {
  return GoRouter(
    initialLocation: '/welcome',
    routes: [
      GoRoute(
        path: '/welcome',
        builder: (context, state) => const WelcomeScreen(),
      ),
      GoRoute(
        path: '/login',
        builder: (context, state) => const LoginScreen(),
      ),
      GoRoute(
        path: '/otp',
        builder: (context, state) {
          final phone = state.extra as String? ?? '';
          return OtpScreen(phone: phone);
        },
      ),

      ShellRoute(
        builder: (context, state, child) => MainShell(child: child),
        routes: [
          GoRoute(
            path: '/',
            builder: (context, state) => const HomeScreen(),
          ),
          GoRoute(
            path: '/bookings',
            builder: (context, state) => const OrderHistoryScreen(),
          ),
          GoRoute(
            path: '/profile',
            builder: (context, state) => const ProfileScreen(),
          ),
        ],
      ),

      GoRoute(
        path: '/booking/pickup',
        builder: (context, state) => const PickupScreen(),
      ),
      GoRoute(
        path: '/booking/dropoff',
        builder: (context, state) => const DropoffScreen(),
      ),
      GoRoute(
        path: '/booking/schedule',
        builder: (context, state) => const ScheduleScreen(),
      ),
      GoRoute(
        path: '/booking/inventory',
        builder: (context, state) => const InventoryScreen(),
      ),
      GoRoute(
        path: '/booking/extras',
        builder: (context, state) => const ExtrasScreen(),
      ),
      GoRoute(
        path: '/booking/vehicle',
        builder: (context, state) => const VehicleScreen(),
      ),
      GoRoute(
        path: '/booking/summary',
        builder: (context, state) => const SummaryScreen(),
      ),
      GoRoute(
        path: '/booking/confirmation',
        builder: (context, state) {
          final orderId = state.extra as String? ?? '';
          return ConfirmationScreen(orderId: orderId);
        },
      ),
      GoRoute(
        path: '/tracking/:orderId',
        builder: (context, state) {
          final orderId = state.pathParameters['orderId']!;
          return TrackingScreen(orderId: orderId);
        },
      ),
      GoRoute(
        path: '/rating/:orderId',
        builder: (context, state) {
          final orderId = state.pathParameters['orderId']!;
          return RatingScreen(orderId: orderId);
        },
      ),
    ],
  );
});
