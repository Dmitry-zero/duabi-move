import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/order.dart';

class BookingState {
  final OrderAddress? pickupAddress;
  final OrderAddress? dropoffAddress;
  final DateTime? scheduledDate;
  final TimeSlot? timeSlot;
  final InventoryType? inventoryType;
  final OrderExtras extras;
  final VehicleType? selectedVehicle;
  final PriceBreakdown? priceEstimate;
  final String? promoCode;
  final String? specialInstructions;
  final String? paymentMethod;
  final bool isLoading;

  const BookingState({
    this.pickupAddress,
    this.dropoffAddress,
    this.scheduledDate,
    this.timeSlot,
    this.inventoryType,
    this.extras = const OrderExtras(),
    this.selectedVehicle,
    this.priceEstimate,
    this.promoCode,
    this.specialInstructions,
    this.paymentMethod,
    this.isLoading = false,
  });

  BookingState copyWith({
    OrderAddress? pickupAddress,
    OrderAddress? dropoffAddress,
    DateTime? scheduledDate,
    TimeSlot? timeSlot,
    InventoryType? inventoryType,
    OrderExtras? extras,
    VehicleType? selectedVehicle,
    PriceBreakdown? priceEstimate,
    String? promoCode,
    String? specialInstructions,
    String? paymentMethod,
    bool? isLoading,
  }) {
    return BookingState(
      pickupAddress: pickupAddress ?? this.pickupAddress,
      dropoffAddress: dropoffAddress ?? this.dropoffAddress,
      scheduledDate: scheduledDate ?? this.scheduledDate,
      timeSlot: timeSlot ?? this.timeSlot,
      inventoryType: inventoryType ?? this.inventoryType,
      extras: extras ?? this.extras,
      selectedVehicle: selectedVehicle ?? this.selectedVehicle,
      priceEstimate: priceEstimate ?? this.priceEstimate,
      promoCode: promoCode ?? this.promoCode,
      specialInstructions: specialInstructions ?? this.specialInstructions,
      paymentMethod: paymentMethod ?? this.paymentMethod,
      isLoading: isLoading ?? this.isLoading,
    );
  }

  bool get isPickupComplete => pickupAddress != null;
  bool get isDropoffComplete => dropoffAddress != null;
  bool get isScheduleComplete => scheduledDate != null && timeSlot != null;
  bool get isInventoryComplete => inventoryType != null;
  bool get isVehicleSelected => selectedVehicle != null;
  bool get isReadyToBook =>
      isPickupComplete &&
      isDropoffComplete &&
      isScheduleComplete &&
      isInventoryComplete &&
      isVehicleSelected;
}

class BookingNotifier extends StateNotifier<BookingState> {
  BookingNotifier() : super(const BookingState());

  void setPickupAddress(OrderAddress address) {
    state = state.copyWith(pickupAddress: address);
  }

  void setDropoffAddress(OrderAddress address) {
    state = state.copyWith(dropoffAddress: address);
  }

  void setSchedule(DateTime date, TimeSlot slot) {
    state = state.copyWith(scheduledDate: date, timeSlot: slot);
  }

  void setInventoryType(InventoryType type) {
    state = state.copyWith(inventoryType: type);
  }

  void setExtras(OrderExtras extras) {
    state = state.copyWith(extras: extras);
  }

  void setVehicle(VehicleType vehicle) {
    state = state.copyWith(selectedVehicle: vehicle);
  }

  void setPriceEstimate(PriceBreakdown estimate) {
    state = state.copyWith(priceEstimate: estimate);
  }

  void setPromoCode(String? code) {
    state = state.copyWith(promoCode: code);
  }

  void setSpecialInstructions(String? instructions) {
    state = state.copyWith(specialInstructions: instructions);
  }

  void setPaymentMethod(String method) {
    state = state.copyWith(paymentMethod: method);
  }

  void reset() {
    state = const BookingState();
  }
}

final bookingProvider =
    StateNotifierProvider<BookingNotifier, BookingState>((ref) {
  return BookingNotifier();
});
