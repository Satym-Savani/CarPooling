import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';

const BACKEND_URL = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

function parseTenDigits(raw?: string): string | null {
  let digits = (raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return /^\d{10}$/.test(digits) ? digits : null;
}

function parseEmail(raw?: string): string | null {
  const email = (raw || '').trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    name?: string;
    phone?: string;
    email?: string;
    mode?: 'login' | 'signup';
    loginBy?: 'phone' | 'email';
  };

  try {
    const res = await fetch(`${BACKEND_URL}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(1000),
    });

    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch {
    // Fallback if Node.js backend is not running
  }

  const mode = body.mode || 'login';
  const store = getStore();

  if (mode === 'signup') {
    const name = body.name?.trim();
    if (!name) {
      return NextResponse.json({ error: 'Full name is required to sign up.' }, { status: 400 });
    }
    const email = parseEmail(body.email);
    if (!email) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    const digits = parseTenDigits(body.phone);
    if (!digits) {
      return NextResponse.json({ error: 'Please enter a valid 10-digit mobile number.' }, { status: 400 });
    }

    if (store.users.some((u) => parseTenDigits(u.phone) === digits)) {
      return NextResponse.json(
        { error: 'This mobile number is already registered. Please log in instead.' },
        { status: 409 },
      );
    }
    if (store.users.some((u) => u.email && u.email.trim().toLowerCase() === email)) {
      return NextResponse.json(
        { error: 'This email address is already registered. Please log in instead.' },
        { status: 409 },
      );
    }

    const newUser = {
      id: `usr-${Date.now()}`,
      name,
      phone: `+91 ${digits}`,
      email,
      role: 'PASSENGER' as const,
      verified: true,
      aadhaarVerified: false,
      dlVerified: false,
      rating: 5.0,
      reviewCount: 0,
      tripsCompleted: 0,
      joinedYear: new Date().getFullYear(),
    };
    store.users.unshift(newUser);
    return NextResponse.json({ user: newUser, token: `syt_${newUser.id}` });
  }

  const loginBy = body.loginBy || (body.email && !body.phone ? 'email' : 'phone');

  if (loginBy === 'email') {
    const email = parseEmail(body.email);
    if (!email) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    const existing = store.users.find((u) => u.email && u.email.trim().toLowerCase() === email);
    if (!existing) {
      return NextResponse.json(
        { error: 'No account found with this email. Please sign up first.' },
        { status: 404 },
      );
    }
    return NextResponse.json({ user: existing, token: `syt_${existing.id}` });
  }

  const digits = parseTenDigits(body.phone);
  if (!digits) {
    return NextResponse.json({ error: 'Please enter a valid 10-digit mobile number.' }, { status: 400 });
  }
  const existing = store.users.find((u) => parseTenDigits(u.phone) === digits);
  if (!existing) {
    return NextResponse.json(
      { error: 'No account found with this mobile number. Please sign up first.' },
      { status: 404 },
    );
  }

  return NextResponse.json({ user: existing, token: `syt_${existing.id}` });
}
