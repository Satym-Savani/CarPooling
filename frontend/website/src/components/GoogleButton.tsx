'use client';

import { useEffect, useRef, useState } from 'react';
import { useSahyatra } from './SahyatraProvider';

declare global {
  interface Window {
    __gsiInitializedClientId?: string;
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id?: string;
            callback: (response: { credential: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement | null,
            options: {
              type?: 'standard' | 'icon';
              theme?: 'outline' | 'filled_blue' | 'filled_black';
              size?: 'large' | 'medium' | 'small';
              text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
              shape?: 'rectangular' | 'pill' | 'circle' | 'square';
              width?: number;
            },
          ) => void;
        };
      };
    };
  }
}

let activeCredentialHandler: ((credential: string) => void) | null = null;

export default function GoogleButton({ onSuccess }: { onSuccess?: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const { login, showToast } = useSahyatra();
  const [submitting, setSubmitting] = useState(false);
  const [gsiReady, setGsiReady] = useState(false);

  const loginRef = useRef(login);
  const showToastRef = useRef(showToast);
  const onSuccessRef = useRef(onSuccess);

  useEffect(() => {
    loginRef.current = login;
    showToastRef.current = showToast;
    onSuccessRef.current = onSuccess;
  }, [login, showToast, onSuccess]);

  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) return;

    let cancelled = false;
    let pollTimer: number | undefined;

    const handleCredential = async (credential: string) => {
      if (cancelled) return;
      setSubmitting(true);
      try {
        const res = await fetch('/api/auth/google', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ credential }),
          signal: AbortSignal.timeout(10000),
        });
        const data = (await res.json().catch(() => ({}))) as {
          user?: { name: string; email: string };
          error?: string;
        };
        if (!res.ok || !data.user) {
          showToastRef.current(data.error || 'Google sign-in failed.');
          return;
        }
        loginRef.current({ name: data.user.name, email: data.user.email, phone: '', verified: true });
        onSuccessRef.current?.();
      } catch {
        showToastRef.current('Google sign-in timed out. Please try again.');
      } finally {
        if (!cancelled) setSubmitting(false);
      }
    };

    const mountButton = () => {
      const google = window.google;
      if (cancelled || !google?.accounts?.id || !ref.current) return false;

      activeCredentialHandler = (credential: string) => {
        void handleCredential(credential);
      };

      if (window.__gsiInitializedClientId !== clientId) {
        google.accounts.id.initialize({
          client_id: clientId,
          callback: ({ credential }: { credential: string }) => {
            activeCredentialHandler?.(credential);
          },
        });
        window.__gsiInitializedClientId = clientId;
      }

      if (!ref.current.hasChildNodes()) {
        google.accounts.id.renderButton(ref.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          width: 400,
        });
      }

      setGsiReady(true);
      return true;
    };

    if (!mountButton()) {
      pollTimer = window.setInterval(() => {
        if (mountButton() && pollTimer !== undefined) {
          window.clearInterval(pollTimer);
          pollTimer = undefined;
        }
      }, 100);
    }

    return () => {
      cancelled = true;
      if (pollTimer !== undefined) {
        window.clearInterval(pollTimer);
      }
    };
  }, []);

  const handleFallbackClick = () => {
    if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) {
      showToast('Google sign-in is not configured yet.');
      return;
    }
    if (!gsiReady && !submitting) {
      showToast('Google Sign-In is still loading. Please try again in a second.');
    }
  };

  return (
    <div
      className="relative w-full min-h-[48px] rounded-md overflow-hidden group"
      onClick={!gsiReady ? handleFallbackClick : undefined}
    >
      {/* Stitch-designed secondary button visual layer */}
      <div
        aria-hidden="true"
        data-component-id="button-secondary"
        data-component-type="button"
        data-component-variant="secondary"
        className={`pointer-events-none w-full min-h-[48px] inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-surface-card text-secondary border border-outline-variant rounded-md font-label text-label-lg transition-colors duration-state-change ease-state-change group-hover:bg-surface-container-low group-focus-within:ring-2 group-focus-within:ring-primary group-focus-within:ring-offset-2 ${
          submitting ? 'opacity-80' : ''
        }`}
      >
        {submitting ? (
          <>
            <span className="w-4 h-4 rounded-full border-2 border-primary/30 border-t-primary animate-spin shrink-0" />
            <span>Signing in...</span>
          </>
        ) : (
          <>
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
              />
            </svg>
            <span>Continue with Google</span>
          </>
        )}
      </div>

      {/* Real Google Identity Services interactive button overlay */}
      <div
        ref={ref}
        className={`absolute inset-0 flex items-center justify-center opacity-[0.01] [&>div]:w-full [&_iframe]:!w-full [&_iframe]:!h-12 ${
          submitting ? 'pointer-events-none' : ''
        }`}
      />
    </div>
  );
}
