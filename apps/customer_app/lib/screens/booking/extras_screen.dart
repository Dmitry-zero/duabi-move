import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../config/theme.dart';
import '../../models/order.dart';
import '../../providers/booking_provider.dart';

class ExtrasScreen extends ConsumerStatefulWidget {
  const ExtrasScreen({super.key});

  @override
  ConsumerState<ExtrasScreen> createState() => _ExtrasScreenState();
}

class _ExtrasScreenState extends ConsumerState<ExtrasScreen> {
  bool _needsPacking = false;
  bool _needsAssembly = false;
  bool _needsMaterials = false;
  bool _needsStorage = false;
  int _extraHelpers = 0;

  void _continue() {
    ref.read(bookingProvider.notifier).setExtras(OrderExtras(
      needsPacking: _needsPacking,
      needsAssembly: _needsAssembly,
      extraHelpers: _extraHelpers,
      needsPackingMaterials: _needsMaterials,
      needsStorage: _needsStorage,
    ));
    context.push('/booking/vehicle');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.surface,
      appBar: AppBar(title: const Text('Extra Services')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Need anything extra?',
              style: TextStyle(fontSize: 20, fontWeight: FontWeight.w600, color: AppColors.textPrimary),
            ),
            const SizedBox(height: 8),
            const Text(
              'Add services to make your move easier',
              style: TextStyle(fontSize: 14, color: AppColors.textSecondary),
            ),
            const SizedBox(height: 24),
            _ServiceToggle(
              icon: Icons.packing_outlined,
              title: 'Packing Service',
              subtitle: 'Professional packing of all items',
              price: 'From AED 200',
              value: _needsPacking,
              onChanged: (v) => setState(() => _needsPacking = v),
            ),
            const SizedBox(height: 12),
            _ServiceToggle(
              icon: Icons.build_outlined,
              title: 'Furniture Assembly',
              subtitle: 'Disassembly & reassembly of furniture',
              price: 'From AED 150',
              value: _needsAssembly,
              onChanged: (v) => setState(() => _needsAssembly = v),
            ),
            const SizedBox(height: 12),
            _ServiceToggle(
              icon: Icons.inventory_2_outlined,
              title: 'Packing Materials',
              subtitle: 'Boxes, bubble wrap, tape included',
              price: 'From AED 100',
              value: _needsMaterials,
              onChanged: (v) => setState(() => _needsMaterials = v),
            ),
            const SizedBox(height: 12),
            _ServiceToggle(
              icon: Icons.warehouse_outlined,
              title: 'Temporary Storage',
              subtitle: 'Secure storage for your items',
              price: 'From AED 300/day',
              value: _needsStorage,
              onChanged: (v) => setState(() => _needsStorage = v),
            ),
            const SizedBox(height: 24),
            const Text(
              'Extra Helpers',
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
            ),
            const SizedBox(height: 4),
            const Text(
              'AED 50/hour per helper',
              style: TextStyle(fontSize: 13, color: AppColors.textSecondary),
            ),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: AppColors.background,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: AppColors.border),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  IconButton(
                    onPressed: _extraHelpers > 0
                        ? () => setState(() => _extraHelpers--)
                        : null,
                    icon: const Icon(Icons.remove_circle_outline),
                    iconSize: 32,
                    color: AppColors.primary,
                  ),
                  const SizedBox(width: 24),
                  Text(
                    '$_extraHelpers',
                    style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w700),
                  ),
                  const SizedBox(width: 24),
                  IconButton(
                    onPressed: _extraHelpers < 4
                        ? () => setState(() => _extraHelpers++)
                        : null,
                    icon: const Icon(Icons.add_circle_outline),
                    iconSize: 32,
                    color: AppColors.primary,
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
      bottomNavigationBar: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: ElevatedButton(
            onPressed: _continue,
            child: const Text('Continue'),
          ),
        ),
      ),
    );
  }
}

class _ServiceToggle extends StatelessWidget {
  final IconData icon;
  final String title;
  final String subtitle;
  final String price;
  final bool value;
  final ValueChanged<bool> onChanged;

  const _ServiceToggle({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.price,
    required this.value,
    required this.onChanged,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: () => onChanged(!value),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: value ? AppColors.primary.withValues(alpha: 0.05) : AppColors.background,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: value ? AppColors.primary : AppColors.border,
            width: value ? 2 : 1,
          ),
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: (value ? AppColors.primary : AppColors.textSecondary).withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(10),
              ),
              child: Icon(icon, color: value ? AppColors.primary : AppColors.textSecondary, size: 24),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: TextStyle(fontWeight: FontWeight.w600, color: value ? AppColors.primary : AppColors.textPrimary)),
                  const SizedBox(height: 2),
                  Text(subtitle, style: const TextStyle(fontSize: 12, color: AppColors.textSecondary)),
                ],
              ),
            ),
            Column(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Text(price, style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.secondary)),
                const SizedBox(height: 4),
                Icon(
                  value ? Icons.check_box : Icons.check_box_outline_blank,
                  color: value ? AppColors.primary : AppColors.textSecondary,
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
