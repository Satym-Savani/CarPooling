export interface CreateRideInput {
  origin: string;
  destination: string;
  pickupPoint: string;
  dropoffPoint: string;
  date: string;
  time24: string;
  seats: number;
  pricePerSeat: number;
  carModel: string;
  registration: string;
}

export interface CreateBookingInput {
  rideId: string;
  seats: number;
  paymentMethod: 'UPI' | 'Card' | 'Net Banking';
  passengerName?: string;
  passengerPhone?: string;
}

export function validateCreateRide(input: Partial<CreateRideInput>): string[] {
  const errors: string[] = [];
  if (!input.origin?.trim()) errors.push('Origin city is required.');
  if (!input.destination?.trim()) errors.push('Destination city is required.');
  if (input.origin && input.destination && input.origin === input.destination) {
    errors.push('Origin and destination must be different cities.');
  }
  if (!input.pickupPoint?.trim()) errors.push('Pickup landmark is required.');
  if (!input.dropoffPoint?.trim()) errors.push('Drop-off landmark is required.');
  if (!input.date) errors.push('Departure date is required.');
  if (!input.seats || input.seats < 1 || input.seats > 6) {
    errors.push('Seats must be between 1 and 6.');
  }
  if (!input.pricePerSeat || input.pricePerSeat < 50 || input.pricePerSeat > 5000) {
    errors.push('Price per seat must be between ₹50 and ₹5,000.');
  }
  if (!input.registration?.trim()) errors.push('Vehicle registration number is required.');
  return errors;
}

export function validateBooking(input: Partial<CreateBookingInput>): string[] {
  const errors: string[] = [];
  if (!input.rideId) errors.push('Ride ID is required.');
  if (!input.seats || input.seats < 1 || input.seats > 4) {
    errors.push('Seats must be between 1 and 4.');
  }
  if (!input.paymentMethod) errors.push('Payment method is required.');
  return errors;
}
