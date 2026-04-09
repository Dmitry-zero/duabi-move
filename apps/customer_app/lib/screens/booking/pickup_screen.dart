import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../config/theme.dart';
import '../../models/order.dart';
import '../../providers/booking_provider.dart';

class PickupScreen extends ConsumerStatefulWidget {
  const PickupScreen({super.key});

  @override
  ConsumerState<PickupScreen> createState() => _PickupScreenState();
}

class _PickupScreenState extends ConsumerState<PickupScreen> {
  final _addressController = TextEditingController();
  final _buildingController = TextEditingController();
  final _apartmentController = TextEditingController();
  final _floorController = TextEditingController();
  final _parkingController = TextEditingController();
  bool _hasElevator = false;
  String? _selectedArea;

  final _dubaiAreas = [
    'Dubai Marina',
    'JBR',
    'Business Bay',
    'Downtown Dubai',
    'JLT',
    'Palm Jumeirah',
    'Deira',
    'Bur Dubai',
    'Al Barsha',
    'Arabian Ranches',
    'Silicon Oasis',
    'Sports City',
    'Motor City',
    'Dubai Hills',
    'Mirdif',
    'Al Quoz',
    'DIFC',
    'City Walk',
  ];

  @override
  void dispose() {
    _addressController.dispose();
    _buildingController.dispose();
    _apartmentController.dispose();
    _floorController.dispose();
    _parkingController.dispose();
    super.dispose();
  }

  void _continue() {
    if (_addressController.text.isEmpty) return;

    final address = OrderAddress(
      id: 'temp_pickup',
      addressLine: _addressController.text,
      area: _selectedArea,
      building: _buildingController.text.isNotEmpty
          ? _buildingController.text
          : null,
      apartment: _apartmentController.text.isNotEmpty
          ? _apartmentController.text
          : null,
      floor: _floorController.text.isNotEmpty
          ? int.tryParse(_floorController.text)
          : null,
      hasElevator: _hasElevator,
      parkingInfo: _parkingController.text.isNotEmpty
          ? _parkingController.text
          : null,
    );

    ref.read(bookingProvider.notifier).setPickupAddress(address);
    context.push('/booking/dropoff');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.surface,
      appBar: AppBar(
        title: const Text('Pickup Address'),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Where are you moving from?',
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.w600,
                color: AppColors.textPrimary,
              ),
            ),
            const SizedBox(height: 20),
            TextFormField(
              controller: _addressController,
              decoration: const InputDecoration(
                labelText: 'Street address',
                prefixIcon: Icon(Icons.location_on_outlined),
                hintText: 'Start typing your address...',
              ),
            ),
            const SizedBox(height: 16),
            DropdownButtonFormField<String>(
              value: _selectedArea,
              decoration: const InputDecoration(
                labelText: 'Area',
                prefixIcon: Icon(Icons.map_outlined),
              ),
              items: _dubaiAreas.map((area) {
                return DropdownMenuItem(value: area, child: Text(area));
              }).toList(),
              onChanged: (value) => setState(() => _selectedArea = value),
            ),
            const SizedBox(height: 16),
            Row(
              children: [
                Expanded(
                  child: TextFormField(
                    controller: _buildingController,
                    decoration: const InputDecoration(
                      labelText: 'Building name',
                      prefixIcon: Icon(Icons.apartment_outlined),
                    ),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: TextFormField(
                    controller: _apartmentController,
                    decoration: const InputDecoration(
                      labelText: 'Apt / Villa #',
                      prefixIcon: Icon(Icons.door_front_door_outlined),
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            Row(
              children: [
                Expanded(
                  child: TextFormField(
                    controller: _floorController,
                    keyboardType: TextInputType.number,
                    decoration: const InputDecoration(
                      labelText: 'Floor',
                      prefixIcon: Icon(Icons.stairs_outlined),
                    ),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 12,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      border: Border.all(color: AppColors.border),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: SwitchListTile(
                      title: const Text(
                        'Elevator',
                        style: TextStyle(fontSize: 14),
                      ),
                      value: _hasElevator,
                      onChanged: (v) => setState(() => _hasElevator = v),
                      contentPadding: EdgeInsets.zero,
                      dense: true,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            TextFormField(
              controller: _parkingController,
              decoration: const InputDecoration(
                labelText: 'Parking instructions (optional)',
                prefixIcon: Icon(Icons.local_parking_outlined),
                hintText: 'e.g., Underground parking B2',
              ),
              maxLines: 2,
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
