import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../config/theme.dart';
import '../../models/order.dart';
import '../../providers/booking_provider.dart';

class ScheduleScreen extends ConsumerStatefulWidget {
  const ScheduleScreen({super.key});

  @override
  ConsumerState<ScheduleScreen> createState() => _ScheduleScreenState();
}

class _ScheduleScreenState extends ConsumerState<ScheduleScreen> {
  DateTime _selectedDate = DateTime.now();
  TimeSlot? _selectedSlot;

  List<DateTime> get _availableDates {
    final now = DateTime.now();
    return List.generate(14, (i) => now.add(Duration(days: i)));
  }

  void _continue() {
    if (_selectedSlot == null) return;
    ref.read(bookingProvider.notifier).setSchedule(_selectedDate, _selectedSlot!);
    context.push('/booking/inventory');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.surface,
      appBar: AppBar(title: const Text('Schedule')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'When do you want to move?',
              style: TextStyle(fontSize: 20, fontWeight: FontWeight.w600, color: AppColors.textPrimary),
            ),
            const SizedBox(height: 24),
            const Text('Select date', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
            const SizedBox(height: 12),
            SizedBox(
              height: 80,
              child: ListView.builder(
                scrollDirection: Axis.horizontal,
                itemCount: _availableDates.length,
                itemBuilder: (context, index) {
                  final date = _availableDates[index];
                  final isSelected = date.day == _selectedDate.day &&
                      date.month == _selectedDate.month;
                  final isToday = date.day == DateTime.now().day;
                  final weekday = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][date.weekday - 1];

                  return GestureDetector(
                    onTap: () => setState(() => _selectedDate = date),
                    child: Container(
                      width: 64,
                      margin: const EdgeInsets.only(right: 8),
                      decoration: BoxDecoration(
                        color: isSelected ? AppColors.primary : AppColors.background,
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(
                          color: isSelected ? AppColors.primary : AppColors.border,
                        ),
                      ),
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Text(
                            isToday ? 'Today' : weekday,
                            style: TextStyle(
                              fontSize: 12,
                              color: isSelected ? Colors.white70 : AppColors.textSecondary,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            '${date.day}',
                            style: TextStyle(
                              fontSize: 22,
                              fontWeight: FontWeight.w700,
                              color: isSelected ? Colors.white : AppColors.textPrimary,
                            ),
                          ),
                        ],
                      ),
                    ),
                  );
                },
              ),
            ),
            const SizedBox(height: 32),
            const Text('Select time slot', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
            const SizedBox(height: 12),
            _TimeSlotOption(
              slot: TimeSlot.asap,
              icon: Icons.flash_on,
              title: 'ASAP',
              subtitle: 'Next available slot',
              isSelected: _selectedSlot == TimeSlot.asap,
              onTap: () => setState(() => _selectedSlot = TimeSlot.asap),
            ),
            const SizedBox(height: 8),
            _TimeSlotOption(
              slot: TimeSlot.morning,
              icon: Icons.wb_sunny_outlined,
              title: 'Morning',
              subtitle: '8:00 AM - 12:00 PM',
              isSelected: _selectedSlot == TimeSlot.morning,
              onTap: () => setState(() => _selectedSlot = TimeSlot.morning),
            ),
            const SizedBox(height: 8),
            _TimeSlotOption(
              slot: TimeSlot.afternoon,
              icon: Icons.wb_cloudy_outlined,
              title: 'Afternoon',
              subtitle: '12:00 PM - 5:00 PM',
              isSelected: _selectedSlot == TimeSlot.afternoon,
              onTap: () => setState(() => _selectedSlot = TimeSlot.afternoon),
            ),
            const SizedBox(height: 8),
            _TimeSlotOption(
              slot: TimeSlot.evening,
              icon: Icons.nights_stay_outlined,
              title: 'Evening',
              subtitle: '5:00 PM - 9:00 PM',
              isSelected: _selectedSlot == TimeSlot.evening,
              onTap: () => setState(() => _selectedSlot = TimeSlot.evening),
            ),
          ],
        ),
      ),
      bottomNavigationBar: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: ElevatedButton(
            onPressed: _selectedSlot != null ? _continue : null,
            child: const Text('Continue'),
          ),
        ),
      ),
    );
  }
}

class _TimeSlotOption extends StatelessWidget {
  final TimeSlot slot;
  final IconData icon;
  final String title;
  final String subtitle;
  final bool isSelected;
  final VoidCallback onTap;

  const _TimeSlotOption({
    required this.slot,
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.isSelected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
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
        child: Row(
          children: [
            Icon(icon, color: isSelected ? AppColors.primary : AppColors.textSecondary, size: 24),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: TextStyle(fontWeight: FontWeight.w600, color: isSelected ? AppColors.primary : AppColors.textPrimary)),
                  Text(subtitle, style: TextStyle(fontSize: 13, color: AppColors.textSecondary)),
                ],
              ),
            ),
            if (isSelected) const Icon(Icons.check_circle, color: AppColors.primary),
          ],
        ),
      ),
    );
  }
}
