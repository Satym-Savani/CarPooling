import { OAuth2Client } from 'google-auth-library';
import { NextResponse } from 'next/server';

const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
const client = clientId ? new OAuth2Client(clientId) : null;

export async function POST(req: Request) {
  if (!clientId || !client) {
    return NextResponse.json(
      { error: 'Google sign-in is not configured on the server.' },
      { status: 500 },
    );
  }

  try {
    const { credential } = (await req.json().catch(() => ({}))) as { credential?: string };
    if (!credential) {
      return NextResponse.json({ error: 'Missing Google credential.' }, { status: 400 });
    }

    const ticket = await client.verifyIdToken({ idToken: credential, audience: clientId });
    const p = ticket.getPayload();
    if (!p?.email_verified || !p.email) {
      return NextResponse.json({ error: 'Google email is not verified.' }, { status: 401 });
    }

    return NextResponse.json({
      user: {
        googleId: p.sub,
        email: p.email,
        name: p.name || p.email.split('@')[0],
      },
    });
  } catch {
    return NextResponse.json({ error: 'Invalid Google login.' }, { status: 401 });
  }
}
