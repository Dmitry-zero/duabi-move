import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../config/theme.dart';

class TrackingScreen extends ConsumerWidget {
  final String orderId;

  const TrackingScreen({super.key, required this.orderId});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Scaffold(
      backgroundColor: AppColors.surface,
      appBar: AppBar(
        title: Text('Order #$orderId'),
        actions: [
          IconButton(
            onPressed: () {},
            icon: const Icon(Icons.support_agent),
          ),
        ],
      ),
      body: Column(
        children: [
          Container(
            height: 250,
            width: double.infinity,
            color: AppColors.background,
            child: const Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(Icons.map_outlined, size: 48, color: AppColors.textSecondary),
                  SizedBox(height: 8),
                  Text('Live map will appear here', style: TextStyle(color: AppColors.textSecondary)),
                ],
              ),
            ),
          ),
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: AppColors.primary.withValues(alpha: 0.05),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: AppColors.primary.withValues(alpha: 0.2)),
                    ),
                    child: const Row(
                      children: [
                        Icon(Icons.local_shipping, color: AppColors.primary),
                        SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text('Finding your driver', style: TextStyle(fontWeight: FontWeight.w600, color: AppColors.primary)),
                              SizedBox(height: 2),
                              Text('Usually takes 5-15 minutes', style: TextStyle(fontSize: 13, color: AppColors.textSecondary)),
                            ],
                          ),
                        ),
                        SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2)),
                      ],
                    ),
                  ),
                  const SizedBox(height: 24),
                  const Text('Timeline', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
                  const SizedBox(height: 16),
                  _TimelineItem(
                    icon: Icons.check_circle,
                    iconColor: AppColors.success,
                    title: 'Order confirmed',
                    subtitle: 'Just now',
                    isCompleted: true,
                  ),
                  _TimelineItem(
                    icon: Icons.person_search,
                    iconColor: AppColors.primary,
                    title: 'Finding driver',
                    subtitle: 'In progress...',
                    isActive: true,
                  ),
                  _TimelineItem(
                    icon: Icons.directions_car,
                    iconColor: AppColors.textHint,
                    title: 'Driver en route to pickup',
                    subtitle: 'Pending',
                  ),
                  _TimelineItem(
                    icon: Icons.inventory,
                    iconColor: AppColors.textHint,
                    title: 'Loading items',
                    subtitle: 'Pending',
                  ),
                  _TimelineItem(
                    icon: Icons.local_shipping,
                    iconColor: AppColors.textHint,
                    title: 'In transit',
                    subtitle: 'Pending',
                  ),
                  _TimelineItem(
                    icon: Icons.unarchive,
                    iconColor: AppColors.textHint,
                    title: 'Unloading',
                    subtitle: 'Pending',
                    isLast: true,
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _TimelineItem extends StatelessWidget {
  final IconData icon;
  final Color iconColor;
  final String title;
  final String subtitle;
  final bool isCompleted;
  final bool isActive;
  final bool isLast;

  const _TimelineItem({
    required this.icon,
    required this.iconColor,
    required this.title,
    required this.subtitle,
    this.isCompleted = false,
    this.isActive = false,
    this.isLast = false,
  });

  @override
  Widget build(BuildContext context) {
    return IntrinsicHeight(
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 40,
            child: Column(
              children: [
                Icon(icon, size: 24, color: iconColor),
                if (!isLast)
                  Expanded(
                    child: Container(
                      width: 2,
                      margin: const EdgeInsets.symmetric(vertical: 4),
                      color: isCompleted ? AppColors.success : AppColors.border,
                    ),
                  ),
              ],
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Padding(
              padding: const EdgeInsets.only(bottom: 24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: TextStyle(
                      fontWeight: isActive ? FontWeight.w600 : FontWeight.w500,
                      color: isCompleted || isActive ? AppColors.textPrimary : AppColors.textHint,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    subtitle,
                    style: TextStyle(
                      fontSize: 13,
                      color: isActive ? AppColors.primary : AppColors.textSecondary,
                      fontWeight: isActive ? FontWeight.w500 : FontWeight.normal,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
