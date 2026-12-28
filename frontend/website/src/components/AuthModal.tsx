'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useSahyatra } from './SahyatraProvider';

export function AuthModal() {
  const { authModal, closeAuthModal, openAuthModal, login } = useSahyatra();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setName('');
    setPhone('');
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
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: isSignup ? name.trim() : undefined,
          phone: phone.trim(),
          mode: authModal,
        }),
      });
      const data = (await res.json()) as {
        user?: { name: string; phone: string; verified: boolean };
      };
      if (data.user) {
        login(data.user);
      } else {
        login({
          name: isSignup ? name.trim() || 'Sahyatra Traveller' : 'Sahyatra Traveller',
          phone: phone.trim() || '+91 98765 43210',
          verified: true,
        });
      }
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
            {isSignup ? 'Create your Sahyatra account' : 'Log in to Sahyatra'}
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

          <label className="flex flex-col gap-1">
            <span className="text-label-md text-secondary">Mobile number (+91)</span>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="min-h-[44px] px-gutter-md bg-surface border border-outline-variant rounded-md text-body-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>

          <p className="text-label-sm text-outline">
            Demo mode: no real OTP is sent. Submitting signs you in locally.
          </p>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[48px] bg-primary text-on-primary rounded-md font-label text-label-lg hover:bg-secondary transition-colors duration-state-change disabled:opacity-60"
          >
            {submitting ? 'Saving...' : isSignup ? 'Sign up' : 'Continue'}
          </button>

          <p className="text-center text-body-sm text-on-surface-variant">
            {isSignup ? 'Already have an account? ' : 'New to Sahyatra? '}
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
