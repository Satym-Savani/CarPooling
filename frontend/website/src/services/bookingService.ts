import { validateBooking, type CreateBookingInput } from '@sahyatra/schemas';
import type { Booking, PaymentRecord } from '@sahyatra/types';
import { getStore } from '../lib/store';

export function listBookings(): Booking[] {
  return getStore().bookings;
}

export function createBooking(input: CreateBookingInput): {
  booking: Booking;
  payment: PaymentRecord;
} {
  const errors = validateBooking(input);
  if (errors.length > 0) {
    throw new Error(errors.join(' '));
  }

  const store = getStore();
  const ride = store.rides.find((r) => r.id === input.rideId);
  if (!ride) {
    throw new Error('Ride not found.');
  }
  if (ride.seatsLeft < input.seats) {
    throw new Error('Not enough seats available.');
  }

  ride.seatsLeft -= input.seats;

  const code = `SYT-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const totalPrice = ride.pricePerSeat * input.seats;

  const booking: Booking = {
    id: `bkg-${Date.now()}`,
    bookingId: code,
    rideId: ride.id,
    passengerId: 'pax-demo',
    passengerName: input.passengerName || 'CarPooling Traveller',
    origin: ride.origin,
    destination: ride.destination,
    pickupPoint: ride.pickupPoint,
    dropoffPoint: ride.dropoffPoint,
    date: ride.date,
    departureTime: ride.departureTime,
    driverName: ride.driver.name,
    seats: input.seats,
    totalPrice,
    paymentMethod: input.paymentMethod,
    status: 'CONFIRMED',
    createdAt: new Date().toISOString(),
  };

  const payment: PaymentRecord = {
    id: `pay-${Date.now()}`,
    bookingId: booking.bookingId,
    amount: totalPrice,
    currency: 'INR',
    method: input.paymentMethod,
    status: 'PAID',
    transactionRef: `TXN${Date.now().toString().slice(-8)}`,
    createdAt: new Date().toISOString(),
  };

  store.bookings.unshift(booking);
  store.payments.unshift(payment);

  return { booking, payment };
}
