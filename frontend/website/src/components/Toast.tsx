'use client';

import { useSahyatra } from './SahyatraProvider';

export function Toast() {
  const { toastMessage, clearToast } = useSahyatra();
  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-md bg-secondary text-on-secondary shadow-elevated border border-accent/40 max-w-sm"
    >
      <span className="material-symbols-outlined text-accent icon-filled" aria-hidden="true">
        check_circle
      </span>
      <span className="text-body-sm">{toastMessage}</span>
      <button
        type="button"
        onClick={clearToast}
        aria-label="Dismiss notification"
        className="ml-auto text-on-secondary/70 hover:text-on-secondary"
      >
        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
          close
        </span>
      </button>
    </div>
  );
}
