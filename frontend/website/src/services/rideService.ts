import { validateCreateRide, type CreateRideInput } from '@sahyatra/schemas';
import type { Ride, RideSearchQuery } from '@sahyatra/types';
import { formatTo12Hour } from '@sahyatra/utils';
import { getStore } from '../lib/store';

export function listRides(query: RideSearchQuery = {}): Ride[] {
  const { rides } = getStore();
  return rides.filter((r) => {
    const matchFrom = !query.from || r.origin.toLowerCase().includes(query.from.toLowerCase());
    const matchTo = !query.to || r.destination.toLowerCase().includes(query.to.toLowerCase());
    const matchSeats = !query.seats || r.seatsLeft >= query.seats;
    return matchFrom && matchTo && matchSeats;
  });
}

export function getRideById(id: string): Ride | undefined {
  return getStore().rides.find((r) => r.id === id);
}

export function createRide(input: CreateRideInput, driverName = 'Verified Driver'): Ride {
  const errors = validateCreateRide(input);
  if (errors.length > 0) {
    throw new Error(errors.join(' '));
  }

  const dep = formatTo12Hour(input.time24);
  const arrMinutes = (dep.minutes + 180) % 1440;
  const arrH = Math.floor(arrMinutes / 60);
  const arrM = arrMinutes % 60;
  const arr = formatTo12Hour(`${String(arrH).padStart(2, '0')}:${String(arrM).padStart(2, '0')}`);

  const ride: Ride = {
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
      bio: 'Newly published CarPooling ride sharing empty intercity seats.',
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

  getStore().rides.unshift(ride);
  return ride;
}
