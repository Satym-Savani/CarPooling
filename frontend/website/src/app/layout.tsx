import type { Metadata } from 'next';
import { AuthModal } from '@/components/AuthModal';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { PublishRideModal } from '@/components/PublishRideModal';
import { RideDetailModal } from '@/components/RideDetailModal';
import { SahyatraProvider } from '@/components/SahyatraProvider';
import { Toast } from '@/components/Toast';
import { listRides } from '@/services/rideService';
import './globals.css';

export const metadata: Metadata = {
  title: 'Carpooling — Your journey. Shared.',
  description: "India's trusted intercity carpooling marketplace launching in Gujarat & Mumbai.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const initialRides = listRides();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@600;700;800&family=Inter:wght@400;500;600;700&family=Source+Code+Pro:wght@600&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning className="bg-surface text-on-surface font-body antialiased">
        <SahyatraProvider initialRides={initialRides}>
          <div className="min-h-screen flex flex-col bg-surface text-on-surface">
            <Header />
            {children}
            <Footer />
            <RideDetailModal />
            <PublishRideModal />
            <AuthModal />
            <Toast />
          </div>
        </SahyatraProvider>
      </body>
    </html>
  );
}
