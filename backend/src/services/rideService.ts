import { validateCreateRide, type CreateRideInput } from '../../../packages/schemas/src/index.ts';
import { formatTo12Hour } from '../../../packages/utils/src/index.ts';
import type { BackendRide } from '../db/seedData.ts';
import { findRideById, findRides, insertRide, type RideFilter } from '../repositories/rideRepository.ts';

export async function listRides(filter: RideFilter = {}): Promise<BackendRide[]> {
  return findRides(filter);
}

export async function getRide(id: string): Promise<BackendRide | null> {
  return findRideById(id);
}

export async function publishRide(input: CreateRideInput, driverName = 'Verified Driver'): Promise<BackendRide> {
  const errors = validateCreateRide(input);
  if (errors.length > 0) {
    throw new Error(errors.join(' '));
  }

  const dep = formatTo12Hour(input.time24);
  const arrMinutes = (dep.minutes + 180) % 1440;
  const arrH = Math.floor(arrMinutes / 60);
  const arrM = arrMinutes % 60;
  const arr = formatTo12Hour(`${String(arrH).padStart(2, '0')}:${String(arrM).padStart(2, '0')}`);

  const ride: BackendRide = {
    id: `ride-${Date.now()}`,
    origin: input.origin,
    pickupPoint: input.pickupPoint,
    destination: input.destination,
    dropoffPoint: input.dropoffPoint,
    via: 'Direct expressway',
    departureTime: dep.label,
    departureMinutes: dep.minutes,
    arrivalTime: arr.label,
    duration: '3h 00m',
    date: input.date,
    pricePerSeat: Number(input.pricePerSeat),
    seatsTotal: Number(input.seats),
    seatsLeft: Number(input.seats),
    instantBook: true,
    driver: {
      id: 'drv-user',
      name: driverName,
      phone: '+91 98765 43210',
      role: 'DRIVER',
      verified: true,
      aadhaarVerified: true,
      dlVerified: true,
      avatar: '/images/driver_aarav.jpg',
      rating: 4.9,
      reviewCount: 1,
      tripsCompleted: 1,
      joinedYear: 2026,
    },
    vehicle: {
      id: `veh-${Date.now()}`,
      model: input.carModel,
      ac: true,
      color: 'Silver',
      registration: input.registration.toUpperCase(),
      luggage: 'Medium bag',
    },
    preferences: ['No smoking', 'Air conditioned', 'UPI accepted'],
  };

  return insertRide(ride);
}
