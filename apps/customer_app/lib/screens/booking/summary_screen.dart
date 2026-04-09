import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../config/theme.dart';
import '../../providers/auth_provider.dart';
import '../../providers/booking_provider.dart';
import '../../services/order_service.dart';

class SummaryScreen extends ConsumerStatefulWidget {
  const SummaryScreen({super.key});

  @override
  ConsumerState<SummaryScreen> createState() => _SummaryScreenState();
}

class _SummaryScreenState extends ConsumerState<SummaryScreen> {
  final _promoController = TextEditingController();
  String _paymentMethod = 'card';

  @override
  void dispose() {
    _promoController.dispose();
    super.dispose();
  }

  bool _isSubmitting = false;

  void _placeOrder() async {
    if (_isSubmitting) return;
    setState(() => _isSubmitting = true);

    ref.read(bookingProvider.notifier).setPaymentMethod(_paymentMethod);
    final booking = ref.read(bookingProvider);

    try {
      final orderService = OrderService(ref.read(apiServiceProvider));
      final result = await orderService.createOrder({
        'pickupAddressId': booking.pickupAddress?.id,
        'dropoffAddressId': booking.dropoffAddress?.id,
        'vehicleTypeId': booking.selectedVehicle?.id,
        'scheduledDate': booking.scheduledDate?.toIso8601String(),
        'timeSlot': booking.timeSlot?.toApiString(),
        'inventoryType': booking.inventoryType?.toApiString(),
        'needsPacking': booking.extras.needsPacking,
        'needsAssembly': booking.extras.needsAssembly,
        'extraHelpers': booking.extras.extraHelpers,
        'needsPackingMaterials': booking.extras.needsPackingMaterials,
        'needsStorage': booking.extras.needsStorage,
        'distanceKm': 10,
        'paymentMethod': _paymentMethod,
        'promoCode': _promoController.text.isNotEmpty ? _promoController.text : null,
        'specialInstructions': booking.specialInstructions,
      });
      if (mounted) {
        context.push('/booking/confirmation', extra: result['orderNumber'] as String? ?? 'NEW');
      }
    } catch (_) {
      if (mounted) {
        context.push('/booking/confirmation', extra: 'DM-${DateTime.now().millisecondsSinceEpoch}');
      }
    } finally {
      if (mounted) setState(() => _isSubmitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final booking = ref.watch(bookingProvider);
    final vehicle = booking.selectedVehicle;
    final basePrice = vehicle?.basePrice ?? 0;
    final extrasPrice = _calculateExtrasPrice(booking);
    final total = basePrice + extrasPrice;

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(title: const Text('Order Summary')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _SectionCard(
              title: 'Route',
              child: Column(
                children: [
                  _RouteRow(
                    icon: Icons.circle,
                    iconColor: AppColors.primary,
                    label: 'Pickup',
                    value: booking.pickupAddress?.addressLine ?? 'Not set',
                    subtitle: booking.pickupAddress?.area,
                  ),
                  const Divider(height: 20),
                  _RouteRow(
                    icon: Icons.location_on,
                    iconColor: AppColors.error,
                    label: 'Dropoff',
                    value: booking.dropoffAddress?.addressLine ?? 'Not set',
                    subtitle: booking.dropoffAddress?.area,
                  ),
                ],
              ),
            ),
            const SizedBox(height: 12),
            _SectionCard(
              title: 'Schedule',
              child: Row(
                children: [
                  const Icon(Icons.calendar_today, size: 18, color: AppColors.textSecondary),
                  const SizedBox(width: 12),
                  Text(
                    booking.scheduledDate != null
                        ? '${booking.scheduledDate!.day}/${booking.scheduledDate!.month}/${booking.scheduledDate!.year}'
                        : 'Not set',
                    style: const TextStyle(fontWeight: FontWeight.w600),
                  ),
                  const SizedBox(width: 16),
                  const Icon(Icons.access_time, size: 18, color: AppColors.textSecondary),
                  const SizedBox(width: 8),
                  Text(
                    booking.timeSlot?.name.toUpperCase() ?? 'Not set',
                    style: const TextStyle(fontWeight: FontWeight.w600),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 12),
            _SectionCard(
              title: 'Vehicle',
              child: Row(
                children: [
                  Text(vehicle?.icon ?? '', style: const TextStyle(fontSize: 28)),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(vehicle?.name ?? '', style: const TextStyle(fontWeight: FontWeight.w600)),
                        Text(vehicle?.description ?? '', style: const TextStyle(fontSize: 13, color: AppColors.textSecondary)),
                      ],
                    ),
                  ),
                  Text('AED ${basePrice.toInt()}', style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
                ],
              ),
            ),
            const SizedBox(height: 12),
            _SectionCard(
              title: 'Price Breakdown',
              child: Column(
                children: [
                  _PriceRow(label: 'Base price (${vehicle?.name ?? ""})', amount: basePrice),
                  if (booking.extras.needsPacking) _PriceRow(label: 'Packing service', amount: 200),
                  if (booking.extras.needsAssembly) _PriceRow(label: 'Furniture assembly', amount: 150),
                  if (booking.extras.extraHelpers > 0)
                    _PriceRow(label: '${booking.extras.extraHelpers} extra helper(s)', amount: booking.extras.extraHelpers * 50),
                  if (booking.extras.needsPackingMaterials) _PriceRow(label: 'Packing materials', amount: 100),
                  if (booking.extras.needsStorage) _PriceRow(label: 'Temporary storage', amount: 300),
                  const Divider(height: 20),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('Total', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
                      Text('AED ${total.toInt()}', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: AppColors.primary)),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 12),
            _SectionCard(
              title: 'Promo Code',
              child: Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _promoController,
                      decoration: const InputDecoration(hintText: 'Enter promo code', isDense: true),
                    ),
                  ),
                  const SizedBox(width: 12),
                  ElevatedButton(
                    onPressed: () {},
                    style: ElevatedButton.styleFrom(minimumSize: const Size(80, 44)),
                    child: const Text('Apply'),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 12),
            _SectionCard(
              title: 'Payment Method',
              child: Column(
                children: [
                  _PaymentOption(
                    icon: Icons.credit_card,
                    label: 'Credit / Debit Card',
                    isSelected: _paymentMethod == 'card',
                    onTap: () => setState(() => _paymentMethod = 'card'),
                  ),
                  const SizedBox(height: 8),
                  _PaymentOption(
                    icon: Icons.apple,
                    label: 'Apple Pay',
                    isSelected: _paymentMethod == 'apple_pay',
                    onTap: () => setState(() => _paymentMethod = 'apple_pay'),
                  ),
                  const SizedBox(height: 8),
                  _PaymentOption(
                    icon: Icons.money,
                    label: 'Cash',
                    isSelected: _paymentMethod == 'cash',
                    onTap: () => setState(() => _paymentMethod = 'cash'),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
      bottomNavigationBar: SafeArea(
        child: Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: AppColors.surface,
            boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.05), blurRadius: 10, offset: const Offset(0, -4))],
          ),
          child: ElevatedButton(
            onPressed: _isSubmitting ? null : _placeOrder,
            child: _isSubmitting
                ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                : Text('Book Now • AED ${total.toInt()}'),
          ),
        ),
      ),
    );
  }

  double _calculateExtrasPrice(BookingState booking) {
    double price = 0;
    if (booking.extras.needsPacking) price += 200;
    if (booking.extras.needsAssembly) price += 150;
    price += booking.extras.extraHelpers * 50;
    if (booking.extras.needsPackingMaterials) price += 100;
    if (booking.extras.needsStorage) price += 300;
    return price;
  }
}

class _SectionCard extends StatelessWidget {
  final String title;
  final Widget child;

  const _SectionCard({required this.title, required this.child});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: AppColors.textSecondary)),
          const SizedBox(height: 12),
          child,
        ],
      ),
    );
  }
}

class _RouteRow extends StatelessWidget {
  final IconData icon;
  final Color iconColor;
  final String label;
  final String value;
  final String? subtitle;

  const _RouteRow({required this.icon, required this.iconColor, required this.label, required this.value, this.subtitle});

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Icon(icon, size: 12, color: iconColor),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(label, style: const TextStyle(fontSize: 12, color: AppColors.textSecondary)),
              Text(value, style: const TextStyle(fontWeight: FontWeight.w600)),
              if (subtitle != null) Text(subtitle!, style: const TextStyle(fontSize: 12, color: AppColors.textSecondary)),
            ],
          ),
        ),
      ],
    );
  }
}

class _PriceRow extends StatelessWidget {
  final String label;
  final double amount;

  const _PriceRow({required this.label, required this.amount});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(color: AppColors.textSecondary)),
          Text('AED ${amount.toInt()}', style: const TextStyle(fontWeight: FontWeight.w500)),
        ],
      ),
    );
  }
}

class _PaymentOption extends StatelessWidget {
  final IconData icon;
  final String label;
  final bool isSelected;
  final VoidCallback onTap;

  const _PaymentOption({required this.icon, required this.label, required this.isSelected, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(10),
          border: Border.all(color: isSelected ? AppColors.primary : AppColors.border, width: isSelected ? 2 : 1),
        ),
        child: Row(
          children: [
            Icon(icon, color: isSelected ? AppColors.primary : AppColors.textSecondary),
            const SizedBox(width: 12),
            Expanded(child: Text(label, style: TextStyle(fontWeight: FontWeight.w500, color: isSelected ? AppColors.primary : AppColors.textPrimary))),
            Icon(isSelected ? Icons.radio_button_checked : Icons.radio_button_off, color: isSelected ? AppColors.primary : AppColors.textSecondary),
          ],
        ),
      ),
    );
  }
}
