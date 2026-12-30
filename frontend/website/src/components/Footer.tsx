'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from './Logo';
import { useSahyatra } from './SahyatraProvider';

export function Footer() {
  const { openPublishModal } = useSahyatra();
  const pathname = usePathname();
  const compact =
    pathname.startsWith('/rides') ||
    pathname.startsWith('/bookings') ||
    pathname.startsWith('/my-rides');

  if (compact) {
    return (
      <footer className="bg-secondary text-on-secondary border-t border-outline-variant/20 mt-gutter-xl">
        <div className="max-w-7xl mx-auto px-page-margin-mobile md:px-page-margin py-section-sm">
          <div className="pt-gutter-sm flex flex-col sm:flex-row items-center justify-between gap-gutter-md text-body-sm text-on-secondary/75">
            <span>© 2026 CarPooling Mobility Pvt. Ltd. All rights reserved.</span>
            <span>Built for Gujarat &amp; India · Prices in INR (₹)</span>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-secondary text-on-secondary border-t border-outline-variant/20">
      <div className="max-w-7xl mx-auto px-page-margin-mobile md:px-page-margin py-section-sm">
        <div className="hidden md:grid grid-cols-1 md:grid-cols-4 gap-gutter-xl pb-gutter-xl border-b border-on-secondary/15">
          <div className="flex flex-col gap-gutter-sm">
            <Logo variant="dark" size="sm" />
            <p className="text-body-sm text-on-secondary/75 text-pretty">
              India's trusted intercity carpooling marketplace. Launching in Gujarat, expanding nationwide.
            </p>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <h3 className="text-label-lg text-on-secondary mb-gutter-xs">Carpooling</h3>
            <Link href="/rides" className="text-body-sm text-on-secondary/75 hover:text-on-secondary">
              Find a ride
            </Link>
            <button
              type="button"
              onClick={openPublishModal}
              className="text-left text-body-sm text-on-secondary/75 hover:text-on-secondary"
            >
              Offer a ride
            </button>
            <Link href="/#how-it-works" className="text-body-sm text-on-secondary/75 hover:text-on-secondary">
              How it works
            </Link>
            <Link href="/#safety" className="text-body-sm text-on-secondary/75 hover:text-on-secondary">
              Safety centre
            </Link>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <h3 className="text-label-lg text-on-secondary mb-gutter-xs">Top Gujarat Routes</h3>
            <Link href="/rides?from=Ahmedabad&to=Vadodara" className="text-body-sm text-on-secondary/75 hover:text-on-secondary">
              Ahmedabad to Vadodara
            </Link>
            <Link href="/rides?from=Ahmedabad&to=Surat" className="text-body-sm text-on-secondary/75 hover:text-on-secondary">
              Ahmedabad to Surat
            </Link>
            <Link href="/rides?from=Ahmedabad&to=Mumbai" className="text-body-sm text-on-secondary/75 hover:text-on-secondary">
              Ahmedabad to Mumbai
            </Link>
            <Link href="/rides?from=Rajkot&to=Ahmedabad" className="text-body-sm text-on-secondary/75 hover:text-on-secondary">
              Rajkot to Ahmedabad
            </Link>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <h3 className="text-label-lg text-on-secondary mb-gutter-xs">Support &amp; Legal</h3>
            <Link href="/#faq" className="text-body-sm text-on-secondary/75 hover:text-on-secondary">
              Help centre &amp; FAQ
            </Link>
            <Link href="/#faq" className="text-body-sm text-on-secondary/75 hover:text-on-secondary">
              Terms &amp; conditions
            </Link>
            <Link href="/#faq" className="text-body-sm text-on-secondary/75 hover:text-on-secondary">
              Privacy policy
            </Link>
            <Link href="/#faq" className="text-body-sm text-on-secondary/75 hover:text-on-secondary">
              Cancellation &amp; refund policy
            </Link>
          </div>
        </div>

        <div className="md:pt-gutter-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-sm text-body-sm text-on-secondary/70">
          <div className="flex flex-col gap-1 md:hidden">
            <span className="font-headline text-title-md text-on-secondary">CarPooling</span>
            <span>© 2026 CarPooling Mobility Pvt. Ltd. · Gujarat &amp; India</span>
          </div>
          <span className="hidden md:inline">© 2026 CarPooling Mobility Pvt. Ltd. All rights reserved.</span>
          <span className="hidden md:inline">Built for Gujarat &amp; India · Prices in INR (₹)</span>
        </div>
      </div>
    </footer>
  );
}
