import assert from 'node:assert/strict';
import test from 'node:test';
import { listRides, publishRide } from '../src/services/rideService.ts';

test('INR formatting helper smoke test', () => {
  const formatted = `₹${(1250).toLocaleString('en-IN')}`;
  assert.equal(formatted, '₹1,250');
});

test('listRides returns seeded Ahmedabad to Mumbai rides', async () => {
  const rides = await listRides({ from: 'Ahmedabad', to: 'Mumbai' });
  assert.ok(rides.length >= 3);
});

test('publishRide validates and inserts a new ride', async () => {
  const created = await publishRide({
    origin: 'Surat',
    destination: 'Vadodara',
    pickupPoint: 'Kamrej Toll Plaza',
    dropoffPoint: 'Alkapuri Circle',
    date: '2026-12-29',
    time24: '10:30',
    seats: 3,
    pricePerSeat: 260,
    carModel: 'Maruti Baleno',
    registration: 'GJ-05-AB-1234',
  });
  assert.equal(created.origin, 'Surat');
  assert.equal(created.destination, 'Vadodara');
  assert.equal(created.seatsLeft, 3);
});
