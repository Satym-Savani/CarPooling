'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Logo } from './Logo';
import { useSahyatra } from './SahyatraProvider';

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, bookings, openAuthModal, logout, openPublishModal } = useSahyatra();
  const pathname = usePathname();
  const router = useRouter();

  const isRidesPage = pathname.startsWith('/rides');

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    if (pathname !== '/') {
      router.push(`/#${id}`);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-surface-card border-b border-outline-variant/50">
      <div className="max-w-7xl mx-auto px-page-margin-mobile md:px-page-margin h-14 md:h-16 flex items-center justify-between gap-gutter-sm md:gap-gutter-lg">
        <div className="flex items-center gap-gutter-xl">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
          >
            <Logo variant="light" size="md" />
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-gutter-lg">
            <Link
              href="/rides"
              className={`flex items-center gap-gutter-xs text-label-lg transition-colors duration-state-change ${
                isRidesPage ? 'text-primary' : 'text-primary hover:text-secondary'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                search
              </span>
              <span>Find a ride</span>
            </Link>
            <button
              type="button"
              onClick={openPublishModal}
              className="flex items-center gap-gutter-xs text-label-lg text-secondary hover:text-primary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add_circle
              </span>
              <span>Offer a ride</span>
            </button>
            <Link
              href="/my-rides"
              className={`text-label-lg transition-colors duration-state-change ${
                pathname.startsWith('/my-rides') ? 'text-primary font-semibold' : 'text-on-surface-variant hover:text-secondary'
              }`}
            >
              My rides
            </Link>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="text-label-lg text-on-surface-variant hover:text-secondary transition-colors duration-state-change"
            >
              How it works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('safety')}
              className="text-label-lg text-on-surface-variant hover:text-secondary transition-colors duration-state-change"
            >
              Safety
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('faq')}
              className="text-label-lg text-on-surface-variant hover:text-secondary transition-colors duration-state-change"
            >
              Help
            </button>
          </nav>
        </div>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-gutter-sm">
          {bookings.length > 0 && (
            <Link
              href="/my-rides"
              className="inline-flex items-center gap-1.5 min-h-[40px] px-gutter-md bg-primary-container text-on-primary-container rounded-md text-label-md hover:bg-surface-variant transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                confirmation_number
              </span>
              <span className="tabular-nums">{bookings.length} booked</span>
            </Link>
          )}
          {user ? (
            <div className="flex items-center gap-gutter-sm">
              <Link
                href="/dashboard"
                className="flex items-center gap-gutter-xs px-gutter-sm py-1.5 rounded-md bg-surface-container-low text-secondary hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-primary text-title-md icon-filled" aria-hidden="true">
                  account_circle
                </span>
                <span className="text-label-md">{user.name}</span>
              </Link>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center justify-center min-h-[40px] px-gutter-md bg-surface-card text-secondary border border-outline-variant rounded-md font-label text-label-lg transition-colors duration-state-change hover:bg-surface-container-low"
              >
                Log out
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="inline-flex items-center justify-center min-h-[40px] px-gutter-md bg-surface-card text-secondary border border-outline-variant rounded-md font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-surface-container-low"
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('signup')}
                className="inline-flex items-center justify-center min-h-[40px] px-gutter-lg bg-primary text-on-primary rounded-md font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-secondary"
              >
                Sign up
              </button>
            </>
          )}
        </div>

        {/* Mobile actions */}
        <div className="flex md:hidden items-center gap-gutter-xs">
          {!user ? (
            <button
              type="button"
              onClick={() => openAuthModal('signup')}
              className="inline-flex items-center justify-center min-h-[36px] px-gutter-md bg-primary text-on-primary rounded-md font-label text-label-md"
            >
              Sign up
            </button>
          ) : (
            <Link
              href="/dashboard"
              className="px-2 py-1 rounded-md bg-surface-container-low text-secondary text-label-sm font-semibold"
            >
              {user.name.split(' ')[0]}
            </Link>
          )}
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center w-10 h-10 text-secondary rounded-md hover:bg-surface-container-low"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden bg-surface-card border-t border-outline-variant/40 px-page-margin-mobile py-gutter-md flex flex-col gap-gutter-sm shadow-elevated"
        >
          <Link href="/rides" onClick={() => setMobileMenuOpen(false)} className="py-2 text-label-lg text-primary">
            Find a ride
          </Link>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              openPublishModal();
            }}
            className="py-2 text-left text-label-lg text-secondary"
          >
            Offer a ride
          </button>
          <Link href="/my-rides" onClick={() => setMobileMenuOpen(false)} className="py-2 text-label-lg text-secondary">
            My rides
          </Link>
          <button
            type="button"
            onClick={() => scrollToSection('how-it-works')}
            className="py-2 text-left text-label-lg text-on-surface-variant"
          >
            How it works
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('safety')}
            className="py-2 text-left text-label-lg text-on-surface-variant"
          >
            Safety
          </button>
          {bookings.length > 0 && (
            <Link href="/bookings" onClick={() => setMobileMenuOpen(false)} className="py-2 text-label-lg text-primary">
              My bookings ({bookings.length})
            </Link>
          )}
          {user ? (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                logout();
              }}
              className="py-2 text-left text-label-lg text-secondary border-t border-outline-variant/40 pt-gutter-sm"
            >
              Log out ({user.name})
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openAuthModal('login');
              }}
              className="py-2 text-left text-label-lg text-secondary border-t border-outline-variant/40 pt-gutter-sm"
            >
              Log in
            </button>
          )}
        </nav>
      )}
    </header>
  );
}
