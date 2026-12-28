import { NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    name?: string;
    phone?: string;
    mode?: 'login' | 'signup';
  };

  try {
    const res = await fetch(`${BACKEND_URL}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      const data = await res.json();
      return NextResponse.json(data);
    }
  } catch {
    // Fallback if Node.js backend is not running
  }

  const user = {
    id: `usr-${Date.now()}`,
    name: body.name?.trim() || 'Sahyatra Traveller',
    phone: body.phone?.trim() || '+91 98765 43210',
    role: 'PASSENGER' as const,
    verified: true,
  };

  return NextResponse.json({ user, token: 'demo-session-token' });
}
