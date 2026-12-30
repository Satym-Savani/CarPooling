'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import GoogleButton from '@/components/GoogleButton';
import { useSahyatra } from '@/components/SahyatraProvider';

function getSafeNextPath(nextParam: string | null): string {
  if (nextParam && nextParam.startsWith('/') && !nextParam.startsWith('//')) {
    return nextParam;
  }
  return '/rides';
}

function LoginForm() {
  const { login } = useSahyatra();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextRaw = searchParams.get('next');
  const nextPath = getSafeNextPath(nextRaw);
  const signupHref = nextRaw ? `/signup?next=${encodeURIComponent(nextPath)}` : '/signup';

  const [loginBy, setLoginBy] = useState<'phone' | 'email'>('phone');
  const [phoneDigits, setPhoneDigits] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (loginBy === 'phone' && phoneDigits.length !== 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (loginBy === 'email' && !email.trim()) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const payload =
        loginBy === 'email'
          ? { email: email.trim(), loginBy: 'email', mode: 'login' }
          : { phone: `+91 ${phoneDigits}`, loginBy: 'phone', mode: 'login' };

      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as {
        user?: { name: string; phone: string; email?: string; verified: boolean };
        error?: string;
      };
      if (!res.ok || !data.user) {
        setError(data.error || 'Log in failed. Please try again.');
        return;
      }
      login(data.user);
      router.push(nextPath);
    } catch {
      setError('Unable to reach server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1 flex items-center justify-center px-page-margin-mobile py-section">
      <div className="bg-surface-card rounded-xl shadow-elevated border border-outline-variant/50 w-full max-w-md p-gutter-xl">
        <h1 className="font-headline text-headline-sm text-secondary mb-gutter-sm">Log in</h1>
        <p className="text-body-sm text-on-surface-variant mb-gutter-md">
          {nextPath.startsWith('/rides/')
            ? 'Log in to continue booking your seat on CarPooling.'
            : 'Log in with your registered mobile number or email address.'}
        </p>

        <div className="grid grid-cols-2 gap-gutter-xs p-1 rounded-md bg-surface-container-low mb-gutter-md">
          <button
            type="button"
            onClick={() => {
              setLoginBy('phone');
              setError(null);
            }}
            className={`py-2 rounded text-label-md transition-colors duration-state-change ${
              loginBy === 'phone'
                ? 'bg-surface-card text-secondary shadow-sm'
                : 'text-on-surface-variant hover:text-secondary'
            }`}
          >
            Mobile number
          </button>
          <button
            type="button"
            onClick={() => {
              setLoginBy('email');
              setError(null);
            }}
            className={`py-2 rounded text-label-md transition-colors duration-state-change ${
              loginBy === 'email'
                ? 'bg-surface-card text-secondary shadow-sm'
                : 'text-on-surface-variant hover:text-secondary'
            }`}
          >
            Email
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          {error && (
            <div
              role="alert"
              className="px-gutter-md py-gutter-sm rounded-md bg-error-container text-on-error-container text-body-sm"
            >
              {error}
            </div>
          )}

          {loginBy === 'phone' ? (
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-secondary">Mobile number</span>
              <div className="flex items-stretch">
                <span className="inline-flex items-center px-gutter-md bg-surface-container-low border border-r-0 border-outline-variant rounded-l-md text-body-md font-semibold text-secondary tabular-nums select-none">
                  +91
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]{10}"
                  maxLength={10}
                  required
                  value={phoneDigits}
                  onChange={(e) => setPhoneDigits(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="9876543210"
                  className="flex-1 min-h-[44px] px-gutter-md bg-surface border border-outline-variant rounded-r-md text-body-md tabular-nums"
                />
              </div>
            </label>
          ) : (
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-secondary">Email address</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="min-h-[44px] px-gutter-md bg-surface border border-outline-variant rounded-md text-body-md"
              />
            </label>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[48px] bg-primary text-on-primary rounded-md font-label text-label-lg hover:bg-secondary disabled:opacity-60"
          >
            {submitting ? 'Logging in...' : 'Continue'}
          </button>

          <div className="flex items-center gap-gutter-sm" aria-hidden="true">
            <div className="flex-1 h-px bg-outline-variant/60" />
            <span className="text-label-sm text-outline uppercase tracking-wide">or</span>
            <div className="flex-1 h-px bg-outline-variant/60" />
          </div>

          <GoogleButton onSuccess={() => router.push(nextPath)} />

          <p className="text-center text-body-sm text-on-surface-variant">
            New here?{' '}
            <Link href={signupHref} className="text-primary font-semibold hover:underline">
              Sign up
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex-1 flex items-center justify-center px-page-margin-mobile py-section">
          <div className="bg-surface-card rounded-xl shadow-elevated border border-outline-variant/50 w-full max-w-md p-gutter-xl text-center text-body-sm text-on-surface-variant">
            Loading log in...
          </div>
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
