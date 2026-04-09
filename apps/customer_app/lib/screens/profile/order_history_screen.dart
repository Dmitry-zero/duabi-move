import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../config/theme.dart';

class OrderHistoryScreen extends ConsumerWidget {
  const OrderHistoryScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(title: const Text('My Bookings')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: const [
          _OrderCard(
            orderNumber: 'DM-2026-0041',
            from: 'Dubai Marina',
            to: 'Business Bay',
            date: 'Apr 5, 2026',
            status: 'COMPLETED',
            price: 850,
          ),
          SizedBox(height: 10),
          _OrderCard(
            orderNumber: 'DM-2026-0038',
            from: 'JLT Cluster D',
            to: 'Downtown Dubai',
            date: 'Mar 20, 2026',
            status: 'COMPLETED',
            price: 650,
          ),
          SizedBox(height: 10),
          _OrderCard(
            orderNumber: 'DM-2026-0035',
            from: 'Sports City',
            to: 'Al Barsha',
            date: 'Mar 1, 2026',
            status: 'CANCELLED',
            price: 499,
          ),
        ],
      ),
    );
  }
}

class _OrderCard extends StatelessWidget {
  final String orderNumber;
  final String from;
  final String to;
  final String date;
  final String status;
  final double price;

  const _OrderCard({
    required this.orderNumber,
    required this.from,
    required this.to,
    required this.date,
    required this.status,
    required this.price,
  });

  Color get _statusColor {
    switch (status) {
      case 'COMPLETED':
        return AppColors.success;
      case 'CANCELLED':
        return AppColors.error;
      case 'IN_TRANSIT':
        return AppColors.info;
      default:
        return AppColors.secondary;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(orderNumber, style: const TextStyle(fontWeight: FontWeight.w600)),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: _statusColor.withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Text(
                  status,
                  style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: _statusColor),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              const Icon(Icons.circle, size: 8, color: AppColors.primary),
              const SizedBox(width: 8),
              Text(from, style: const TextStyle(fontSize: 14)),
            ],
          ),
          Padding(
            padding: const EdgeInsets.only(left: 3),
            child: Container(width: 2, height: 16, color: AppColors.border),
          ),
          Row(
            children: [
              const Icon(Icons.location_on, size: 8, color: AppColors.error),
              const SizedBox(width: 8),
              Text(to, style: const TextStyle(fontSize: 14)),
            ],
          ),
          const SizedBox(height: 12),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(date, style: const TextStyle(fontSize: 13, color: AppColors.textSecondary)),
              Text('AED ${price.toInt()}', style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
            ],
          ),
        ],
      ),
    );
  }
}
