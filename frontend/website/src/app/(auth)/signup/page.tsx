'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { useSahyatra } from '@/components/SahyatraProvider';

export default function SignupPage() {
  const { login } = useSahyatra();
  const router = useRouter();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim(), phone: phone.trim(), mode: 'signup' }),
    });
    const data = (await res.json()) as {
      user?: { name: string; phone: string; verified: boolean };
    };
    login(
      data.user || {
        name: name.trim() || 'Sahyatra Traveller',
        phone: phone.trim() || '+91 98765 43210',
        verified: true,
      },
    );
    router.push('/rides');
  };

  return (
    <main className="flex-1 flex items-center justify-center px-page-margin-mobile py-section">
      <div className="bg-surface-card rounded-xl shadow-elevated border border-outline-variant/50 w-full max-w-md p-gutter-xl">
        <h1 className="font-headline text-headline-sm text-secondary mb-gutter-sm">Create your account</h1>
        <p className="text-body-sm text-on-surface-variant mb-gutter-lg">
          Join verified commuters across Gujarat and Mumbai.
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="text-label-md text-secondary">Full name</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Nisha Shah"
              className="min-h-[44px] px-gutter-md bg-surface border border-outline-variant rounded-md text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-md text-secondary">Mobile number (+91)</span>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="min-h-[44px] px-gutter-md bg-surface border border-outline-variant rounded-md text-body-md tabular-nums"
            />
          </label>
          <button
            type="submit"
            className="min-h-[48px] bg-primary text-on-primary rounded-md font-label text-label-lg hover:bg-secondary"
          >
            Sign up
          </button>
          <p className="text-center text-body-sm text-on-surface-variant">
            Already have an account?{' '}
            <Link href="/login" className="text-primary font-semibold hover:underline">
              Log in
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}
