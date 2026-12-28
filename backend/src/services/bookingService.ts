import { validateBooking, type CreateBookingInput } from '../../../packages/schemas/src/index.ts';
import { getMongoDb } from '../db/mongo.ts';
import { memoryStore, type BackendBooking, type BackendPayment } from '../db/seedData.ts';
import { decrementRideSeats, findRideById } from '../repositories/rideRepository.ts';

export async function listBookings(): Promise<BackendBooking[]> {
  const db = getMongoDb();
  if (db) {
    const docs = await db.collection<BackendBooking>('bookings').find({}).sort({ createdAt: -1 }).toArray();
    if (docs.length > 0) return docs;
  }
  return memoryStore.bookings;
}

export async function listPayments(): Promise<BackendPayment[]> {
  const db = getMongoDb();
  if (db) {
    const docs = await db.collection<BackendPayment>('payments').find({}).sort({ createdAt: -1 }).toArray();
    if (docs.length > 0) return docs;
  }
  return memoryStore.payments;
}

export async function createBooking(input: CreateBookingInput): Promise<{
  booking: BackendBooking;
  payment: BackendPayment;
}> {
  const errors = validateBooking(input);
  if (errors.length > 0) {
    throw new Error(errors.join(' '));
  }

  const ride = await findRideById(input.rideId);
  if (!ride) {
    throw new Error('Ride not found.');
  }

  const updated = await decrementRideSeats(input.rideId, input.seats);
  if (!updated) {
    throw new Error('Not enough seats available.');
  }

  const code = `SYT-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const totalPrice = ride.pricePerSeat * input.seats;
  const now = new Date().toISOString();

  const booking: BackendBooking = {
    id: `bkg-${Date.now()}`,
    bookingId: code,
    rideId: ride.id,
    passengerId: 'pax-demo',
    passengerName: input.passengerName || 'Sahyatra Traveller',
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
    createdAt: now,
  };

  const payment: BackendPayment = {
    id: `pay-${Date.now()}`,
    bookingId: booking.bookingId,
    amount: totalPrice,
    currency: 'INR',
    method: input.paymentMethod,
    status: 'PAID',
    transactionRef: `TXN${Date.now().toString().slice(-8)}`,
    createdAt: now,
  };

  const db = getMongoDb();
  if (db) {
    await db.collection<BackendBooking>('bookings').insertOne({ ...booking });
    await db.collection<BackendPayment>('payments').insertOne({ ...payment });
  }
  memoryStore.bookings.unshift(booking);
  memoryStore.payments.unshift(payment);

  return { booking, payment };
}
