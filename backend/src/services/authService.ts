import { getMongoDb } from '../db/mongo.ts';
import { memoryStore, type BackendUser } from '../db/seedData.ts';

export interface AuthInput {
  name?: string;
  phone?: string;
  mode?: 'login' | 'signup';
}

export async function listUsers(): Promise<BackendUser[]> {
  const db = getMongoDb();
  if (db) {
    const docs = await db.collection<BackendUser>('users').find({}).toArray();
    if (docs.length > 0) return docs;
  }
  return memoryStore.users;
}

export async function authenticateUser(input: AuthInput): Promise<{
  user: BackendUser & { lastLoginAt: string };
  token: string;
}> {
  const phone = input.phone?.trim();
  if (!phone) {
    throw new Error('Mobile number is required.');
  }

  const now = new Date().toISOString();
  const db = getMongoDb();

  if (db) {
    const users = db.collection<BackendUser & { lastLoginAt?: string; createdAt?: string }>('users');
    const existing = await users.findOne({ phone });

    if (existing) {
      const updatedName = input.name?.trim() || existing.name;
      await users.updateOne(
        { phone },
        {
          $set: {
            name: updatedName,
            lastLoginAt: now,
          },
        },
      );
      return {
        user: { ...existing, name: updatedName, lastLoginAt: now },
        token: `syt_${existing.id}`,
      };
    }

    const newUser: BackendUser & { lastLoginAt: string; createdAt: string } = {
      id: `usr-${Date.now()}`,
      name: input.name?.trim() || 'Sahyatra Traveller',
      phone,
      role: 'PASSENGER',
      verified: true,
      aadhaarVerified: false,
      dlVerified: false,
      avatar: '/images/driver_aarav.jpg',
      rating: 5.0,
      reviewCount: 0,
      tripsCompleted: 0,
      joinedYear: new Date().getFullYear(),
      lastLoginAt: now,
      createdAt: now,
    };

    await users.insertOne({ ...newUser });
    return {
      user: newUser,
      token: `syt_${newUser.id}`,
    };
  }

  // Fallback in-memory store
  const existingMem = memoryStore.users.find((u) => u.phone === phone);
  if (existingMem) {
    return {
      user: { ...existingMem, lastLoginAt: now },
      token: `syt_${existingMem.id}`,
    };
  }

  const createdMem: BackendUser = {
    id: `usr-${Date.now()}`,
    name: input.name?.trim() || 'Sahyatra Traveller',
    phone,
    role: 'PASSENGER',
    verified: true,
    aadhaarVerified: false,
    dlVerified: false,
    avatar: '/images/driver_aarav.jpg',
    rating: 5.0,
    reviewCount: 0,
    tripsCompleted: 0,
    joinedYear: new Date().getFullYear(),
  };
  memoryStore.users.unshift(createdMem);
  return {
    user: { ...createdMem, lastLoginAt: now },
    token: `syt_${createdMem.id}`,
  };
}
