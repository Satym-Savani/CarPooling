import { OAuth2Client } from 'google-auth-library';
import { NextResponse } from 'next/server';

const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
const client = new OAuth2Client(clientId);

export async function POST(req: Request) {
  try {
    const { credential } = await req.json();
    const ticket = await client.verifyIdToken({ idToken: credential, audience: clientId });
    const p = ticket.getPayload();
    if (!p?.email_verified) throw new Error('Email not verified');

    // TODO: find or create the user, then start your session
    return NextResponse.json({ user: { googleId: p.sub, email: p.email, name: p.name } });
  } catch {
    return NextResponse.json({ error: 'Invalid Google login' }, { status: 401 });
  }
}