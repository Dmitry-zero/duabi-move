import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../config/theme.dart';
import '../../models/order.dart';
import '../../providers/booking_provider.dart';

class VehicleScreen extends ConsumerStatefulWidget {
  const VehicleScreen({super.key});

  @override
  ConsumerState<VehicleScreen> createState() => _VehicleScreenState();
}

class _VehicleScreenState extends ConsumerState<VehicleScreen> {
  int? _selectedIndex;

  final _vehicles = const [
    VehicleType(
      id: 'pickup',
      name: 'Pickup Truck',
      capacityCbm: 3,
      maxWeight: 500,
      basePrice: 199,
      pricePerKm: 3,
      description: 'Small moves, few items',
      icon: '🛻',
    ),
    VehicleType(
      id: '3ton',
      name: '3-Ton Truck',
      capacityCbm: 15,
      maxWeight: 3000,
      basePrice: 499,
      pricePerKm: 5,
      description: 'Studio & 1BR apartments',
      icon: '🚛',
    ),
    VehicleType(
      id: '7ton',
      name: '7-Ton Truck',
      capacityCbm: 30,
      maxWeight: 7000,
      basePrice: 799,
      pricePerKm: 7,
      description: '2-3BR apartments',
      icon: '🚚',
    ),
    VehicleType(
      id: '10ton',
      name: '10-Ton Truck',
      capacityCbm: 45,
      maxWeight: 10000,
      basePrice: 1199,
      pricePerKm: 9,
      description: '3BR+ & villas',
      icon: '🏗️',
    ),
  ];

  void _continue() {
    if (_selectedIndex == null) return;
    ref.read(bookingProvider.notifier).setVehicle(_vehicles[_selectedIndex!]);
    context.push('/booking/summary');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.surface,
      appBar: AppBar(title: const Text('Choose Vehicle')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Select truck size',
              style: TextStyle(fontSize: 20, fontWeight: FontWeight.w600, color: AppColors.textPrimary),
            ),
            const SizedBox(height: 8),
            const Text(
              'Based on your inventory, we recommend a suitable truck',
              style: TextStyle(fontSize: 14, color: AppColors.textSecondary),
            ),
            const SizedBox(height: 24),
            ...List.generate(_vehicles.length, (index) {
              final vehicle = _vehicles[index];
              final isSelected = _selectedIndex == index;
              final isRecommended = index == 1;

              return Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: GestureDetector(
                  onTap: () => setState(() => _selectedIndex = index),
                  child: Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: isSelected ? AppColors.primary.withValues(alpha: 0.05) : AppColors.background,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(
                        color: isSelected ? AppColors.primary : AppColors.border,
                        width: isSelected ? 2 : 1,
                      ),
                    ),
                    child: Column(
                      children: [
                        if (isRecommended)
                          Container(
                            width: double.infinity,
                            margin: const EdgeInsets.only(bottom: 10),
                            padding: const EdgeInsets.symmetric(vertical: 4),
                            decoration: BoxDecoration(
                              color: AppColors.secondary.withValues(alpha: 0.1),
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: const Text(
                              'RECOMMENDED',
                              textAlign: TextAlign.center,
                              style: TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w700,
                                color: AppColors.secondary,
                                letterSpacing: 0.5,
                              ),
                            ),
                          ),
                        Row(
                          children: [
                            Text(vehicle.icon ?? '', style: const TextStyle(fontSize: 40)),
                            const SizedBox(width: 16),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    vehicle.name,
                                    style: TextStyle(
                                      fontWeight: FontWeight.w600,
                                      fontSize: 16,
                                      color: isSelected ? AppColors.primary : AppColors.textPrimary,
                                    ),
                                  ),
                                  const SizedBox(height: 2),
                                  Text(
                                    vehicle.description ?? '',
                                    style: const TextStyle(fontSize: 13, color: AppColors.textSecondary),
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    'Up to ${vehicle.maxWeight.toInt()} kg • ${vehicle.capacityCbm.toInt()} m³',
                                    style: const TextStyle(fontSize: 12, color: AppColors.textHint),
                                  ),
                                ],
                              ),
                            ),
                            Column(
                              crossAxisAlignment: CrossAxisAlignment.end,
                              children: [
                                Text(
                                  'AED ${vehicle.basePrice.toInt()}',
                                  style: TextStyle(
                                    fontSize: 18,
                                    fontWeight: FontWeight.w700,
                                    color: isSelected ? AppColors.primary : AppColors.textPrimary,
                                  ),
                                ),
                                Text(
                                  'base price',
                                  style: TextStyle(fontSize: 11, color: AppColors.textSecondary),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ),
              );
            }),
          ],
        ),
      ),
      bottomNavigationBar: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: ElevatedButton(
            onPressed: _selectedIndex != null ? _continue : null,
            child: const Text('Continue'),
          ),
        ),
      ),
    );
  }
}
