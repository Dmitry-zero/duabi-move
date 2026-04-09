import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../config/theme.dart';
import '../../providers/auth_provider.dart';

class ProfileScreen extends ConsumerWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: SingleChildScrollView(
          child: Column(
            children: [
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(24),
                color: AppColors.surface,
                child: Column(
                  children: [
                    CircleAvatar(
                      radius: 40,
                      backgroundColor: AppColors.primary.withValues(alpha: 0.1),
                      child: const Icon(Icons.person, size: 40, color: AppColors.primary),
                    ),
                    const SizedBox(height: 12),
                    const Text(
                      'John Doe',
                      style: TextStyle(fontSize: 20, fontWeight: FontWeight.w600),
                    ),
                    const SizedBox(height: 4),
                    const Text(
                      '+971 50 123 4567',
                      style: TextStyle(color: AppColors.textSecondary),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 8),
              _ProfileSection(
                items: [
                  _ProfileItem(icon: Icons.person_outline, label: 'Edit Profile', onTap: () {}),
                  _ProfileItem(icon: Icons.location_on_outlined, label: 'Saved Addresses', onTap: () {}),
                  _ProfileItem(icon: Icons.credit_card_outlined, label: 'Payment Methods', onTap: () {}),
                ],
              ),
              const SizedBox(height: 8),
              _ProfileSection(
                items: [
                  _ProfileItem(icon: Icons.receipt_long_outlined, label: 'Order History', onTap: () => context.go('/bookings')),
                  _ProfileItem(icon: Icons.local_offer_outlined, label: 'Promo Codes', onTap: () {}),
                  _ProfileItem(icon: Icons.notifications_outlined, label: 'Notifications', onTap: () {}),
                ],
              ),
              const SizedBox(height: 8),
              _ProfileSection(
                items: [
                  _ProfileItem(icon: Icons.help_outline, label: 'Help & Support', onTap: () {}),
                  _ProfileItem(icon: Icons.info_outline, label: 'About', onTap: () {}),
                  _ProfileItem(
                    icon: Icons.logout,
                    label: 'Log Out',
                    isDestructive: true,
                    onTap: () {
                      ref.read(authProvider.notifier).logout();
                      context.go('/welcome');
                    },
                  ),
                ],
              ),
              const SizedBox(height: 24),
              const Text(
                'Dubai Move v1.0.0',
                style: TextStyle(fontSize: 12, color: AppColors.textHint),
              ),
              const SizedBox(height: 24),
            ],
          ),
        ),
      ),
    );
  }
}

class _ProfileSection extends StatelessWidget {
  final List<_ProfileItem> items;

  const _ProfileSection({required this.items});

  @override
  Widget build(BuildContext context) {
    return Container(
      color: AppColors.surface,
      child: Column(
        children: items.map((item) {
          return Column(
            children: [
              ListTile(
                leading: Icon(
                  item.icon,
                  color: item.isDestructive ? AppColors.error : AppColors.textSecondary,
                ),
                title: Text(
                  item.label,
                  style: TextStyle(
                    color: item.isDestructive ? AppColors.error : AppColors.textPrimary,
                    fontWeight: FontWeight.w500,
                  ),
                ),
                trailing: item.isDestructive
                    ? null
                    : const Icon(Icons.chevron_right, color: AppColors.textSecondary),
                onTap: item.onTap,
              ),
              if (item != items.last)
                const Divider(height: 1, indent: 56),
            ],
          );
        }).toList(),
      ),
    );
  }
}

class _ProfileItem {
  final IconData icon;
  final String label;
  final VoidCallback onTap;
  final bool isDestructive;

  const _ProfileItem({
    required this.icon,
    required this.label,
    required this.onTap,
    this.isDestructive = false,
  });
}
