'use client';

import { useEffect, useState, type FormEvent } from 'react';
import GoogleButton from './GoogleButton';
import { useSahyatra } from './SahyatraProvider';

export function AuthModal() {
  const { authModal, closeAuthModal, openAuthModal, login } = useSahyatra();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneDigits, setPhoneDigits] = useState('');
  const [loginBy, setLoginBy] = useState<'phone' | 'email'>('phone');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setName('');
    setEmail('');
    setPhoneDigits('');
    setLoginBy('phone');
    setError(null);
    setSubmitting(false);
  }, [authModal]);

  useEffect(() => {
    if (!authModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAuthModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [authModal, closeAuthModal]);

  if (!authModal) return null;

  const isSignup = authModal === 'signup';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isSignup) {
      if (!email.trim()) {
        setError('Please enter your email address.');
        return;
      }
      if (phoneDigits.length !== 10) {
        setError('Please enter a valid 10-digit mobile number.');
        return;
      }
    } else if (loginBy === 'phone' && phoneDigits.length !== 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    } else if (loginBy === 'email' && !email.trim()) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = isSignup
        ? {
            name: name.trim(),
            email: email.trim(),
            phone: `+91 ${phoneDigits}`,
            mode: 'signup',
          }
        : loginBy === 'email'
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
        setError(data.error || 'Authentication failed. Please try again.');
        return;
      }
      login(data.user);
    } catch {
      setError('Unable to reach server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-secondary/60 p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAuthModal();
      }}
    >
      <div className="bg-surface-card rounded-xl shadow-elevated border border-outline-variant/50 w-full max-w-md overflow-hidden">
        <div className="px-gutter-lg py-gutter-md border-b border-outline-variant/40 flex items-center justify-between">
          <h2 id="auth-modal-title" className="font-headline text-title-lg text-secondary">
            {isSignup ? 'Create your account' : 'Log in'}
          </h2>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close authentication modal"
            className="w-9 h-9 rounded-full inline-flex items-center justify-center text-secondary hover:bg-surface-container-low"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-gutter-lg flex flex-col gap-gutter-md">
          {error && (
            <div
              role="alert"
              className="px-gutter-md py-gutter-sm rounded-md bg-error-container text-on-error-container text-body-sm"
            >
              {error}
            </div>
          )}

          {!isSignup && (
            <div className="grid grid-cols-2 gap-gutter-xs p-1 rounded-md bg-surface-container-low">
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
          )}

          {isSignup && (
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-secondary">Full name</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Nisha Shah"
                className="min-h-[44px] px-gutter-md bg-surface border border-outline-variant rounded-md text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>
          )}

          {(isSignup || loginBy === 'email') && (
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-secondary">Email address</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="min-h-[44px] px-gutter-md bg-surface border border-outline-variant rounded-md text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>
          )}

          {(isSignup || loginBy === 'phone') && (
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
                  className="flex-1 min-h-[44px] px-gutter-md bg-surface border border-outline-variant rounded-r-md text-body-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </label>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[48px] bg-primary text-on-primary rounded-md font-label text-label-lg hover:bg-secondary transition-colors duration-state-change disabled:opacity-60"
          >
            {submitting ? 'Please wait...' : isSignup ? 'Sign up' : 'Continue'}
          </button>

          <div className="flex items-center gap-gutter-sm" aria-hidden="true">
            <div className="flex-1 h-px bg-outline-variant/60" />
            <span className="text-label-sm text-outline uppercase tracking-wide">or</span>
            <div className="flex-1 h-px bg-outline-variant/60" />
          </div>

          <GoogleButton />

          <p className="text-center text-body-sm text-on-surface-variant">
            {isSignup ? 'Already have an account? ' : 'New here? '}
            <button
              type="button"
              onClick={() => openAuthModal(isSignup ? 'login' : 'signup')}
              className="text-primary font-semibold hover:underline"
            >
              {isSignup ? 'Log in' : 'Sign up'}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
