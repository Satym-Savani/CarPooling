import { getMongoDb } from '../db/mongo.ts';
import { memoryStore, type BackendUser } from '../db/seedData.ts';

export interface AuthInput {
  name?: string;
  phone?: string;
  email?: string;
  mode?: 'login' | 'signup';
  loginBy?: 'phone' | 'email';
}

export class AuthError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function extractTenDigits(raw?: string): string {
  let digits = (raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  if (!/^\d{10}$/.test(digits)) {
    throw new AuthError('Please enter a valid 10-digit mobile number.', 400);
  }
  return digits;
}

export function normalizeEmail(raw?: string): string {
  const email = (raw || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AuthError('Please enter a valid email address.', 400);
  }
  return email;
}

function formatIndianPhone(digits: string): string {
  return `+91 ${digits}`;
}

function phoneVariants(digits: string): string[] {
  return [`+91 ${digits}`, `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`, digits];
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
  const mode = input.mode || 'login';
  const now = new Date().toISOString();
  const db = getMongoDb();

  if (mode === 'signup') {
    const name = input.name?.trim();
    if (!name) {
      throw new AuthError('Full name is required to sign up.', 400);
    }
    const email = normalizeEmail(input.email);
    const digits = extractTenDigits(input.phone);
    const phone = formatIndianPhone(digits);
    const variants = phoneVariants(digits);

    if (db) {
      const users = db.collection<BackendUser & { lastLoginAt?: string; createdAt?: string }>('users');
      const existingPhone = await users.findOne({ phone: { $in: variants } });
      if (existingPhone) {
        throw new AuthError('This mobile number is already registered. Please log in instead.', 409);
      }
      const existingEmail = await users.findOne({ email });
      if (existingEmail) {
        throw new AuthError('This email address is already registered. Please log in instead.', 409);
      }

      const newUser: BackendUser & { lastLoginAt: string; createdAt: string } = {
        id: `usr-${Date.now()}`,
        name,
        phone,
        email,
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
      return { user: newUser, token: `syt_${newUser.id}` };
    }

    const existingMemPhone = memoryStore.users.find((u) => {
      try {
        return extractTenDigits(u.phone) === digits;
      } catch {
        return false;
      }
    });
    if (existingMemPhone) {
      throw new AuthError('This mobile number is already registered. Please log in instead.', 409);
    }
    const existingMemEmail = memoryStore.users.find(
      (u) => u.email && u.email.trim().toLowerCase() === email,
    );
    if (existingMemEmail) {
      throw new AuthError('This email address is already registered. Please log in instead.', 409);
    }

    const createdMem: BackendUser = {
      id: `usr-${Date.now()}`,
      name,
      phone,
      email,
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
    return { user: { ...createdMem, lastLoginAt: now }, token: `syt_${createdMem.id}` };
  }

  // mode === 'login'
  const loginBy = input.loginBy || (input.email && !input.phone ? 'email' : 'phone');

  if (loginBy === 'email') {
    const email = normalizeEmail(input.email);
    if (db) {
      const users = db.collection<BackendUser & { lastLoginAt?: string }>('users');
      const existing = await users.findOne({ email });
      if (!existing) {
        throw new AuthError('No account found with this email. Please sign up first.', 404);
      }
      await users.updateOne({ _id: existing._id }, { $set: { lastLoginAt: now } });
      return { user: { ...existing, lastLoginAt: now }, token: `syt_${existing.id}` };
    }

    const existingMem = memoryStore.users.find(
      (u) => u.email && u.email.trim().toLowerCase() === email,
    );
    if (!existingMem) {
      throw new AuthError('No account found with this email. Please sign up first.', 404);
    }
    return { user: { ...existingMem, lastLoginAt: now }, token: `syt_${existingMem.id}` };
  }

  // loginBy === 'phone'
  const digits = extractTenDigits(input.phone);
  const variants = phoneVariants(digits);
  if (db) {
    const users = db.collection<BackendUser & { lastLoginAt?: string }>('users');
    const existing = await users.findOne({ phone: { $in: variants } });
    if (!existing) {
      throw new AuthError('No account found with this mobile number. Please sign up first.', 404);
    }
    await users.updateOne({ _id: existing._id }, { $set: { lastLoginAt: now } });
    return { user: { ...existing, lastLoginAt: now }, token: `syt_${existing.id}` };
  }

  const existingMem = memoryStore.users.find((u) => {
    try {
      return extractTenDigits(u.phone) === digits;
    } catch {
      return false;
    }
  });
  if (!existingMem) {
    throw new AuthError('No account found with this mobile number. Please sign up first.', 404);
  }
  return { user: { ...existingMem, lastLoginAt: now }, token: `syt_${existingMem.id}` };
}
