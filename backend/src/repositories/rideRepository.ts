import { getMongoDb } from '../db/mongo.ts';
import { memoryStore, type BackendRide } from '../db/seedData.ts';

export interface RideFilter {
  from?: string;
  to?: string;
  date?: string;
  seats?: number;
}

export async function findRides(filter: RideFilter = {}): Promise<BackendRide[]> {
  const db = getMongoDb();
  if (db) {
    const query: Record<string, unknown> = {};
    if (filter.from) query.origin = { $regex: filter.from, $options: 'i' };
    if (filter.to) query.destination = { $regex: filter.to, $options: 'i' };
    if (filter.seats) query.seatsLeft = { $gte: filter.seats };

    const docs = await db.collection<BackendRide>('rides').find(query).toArray();
    if (docs.length > 0) return docs;
  }

  return memoryStore.rides.filter((r) => {
    const matchFrom = !filter.from || r.origin.toLowerCase().includes(filter.from.toLowerCase());
    const matchTo = !filter.to || r.destination.toLowerCase().includes(filter.to.toLowerCase());
    const matchSeats = !filter.seats || r.seatsLeft >= filter.seats;
    return matchFrom && matchTo && matchSeats;
  });
}

export async function findRideById(id: string): Promise<BackendRide | null> {
  const db = getMongoDb();
  if (db) {
    const doc = await db.collection<BackendRide>('rides').findOne({ id });
    if (doc) return doc;
  }
  return memoryStore.rides.find((r) => r.id === id) || null;
}

export async function insertRide(ride: BackendRide): Promise<BackendRide> {
  const db = getMongoDb();
  if (db) {
    await db.collection<BackendRide>('rides').insertOne({ ...ride });
  }
  memoryStore.rides.unshift(ride);
  return ride;
}

export async function decrementRideSeats(rideId: string, seats: number): Promise<BackendRide | null> {
  const db = getMongoDb();
  if (db) {
    await db
      .collection<BackendRide>('rides')
      .updateOne({ id: rideId, seatsLeft: { $gte: seats } }, { $inc: { seatsLeft: -seats } });
  }
  const ride = memoryStore.rides.find((r) => r.id === rideId);
  if (!ride || ride.seatsLeft < seats) return null;
  ride.seatsLeft -= seats;
  return ride;
}
