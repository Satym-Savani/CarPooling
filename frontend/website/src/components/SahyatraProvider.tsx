'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { SahyatraApiClient } from '@sahyatra/api-client';
import type { Booking, PaymentMethod, Ride } from '@sahyatra/types';

export interface UserSession {
  name: string;
  phone: string;
  email?: string;
  verified: boolean;
}

export type AuthModalMode = 'login' | 'signup' | null;

interface SahyatraContextValue {
  rides: Ride[];
  bookings: Booking[];
  user: UserSession | null;
  authModal: AuthModalMode;
  publishModalOpen: boolean;
  selectedRideId: string | null;
  toastMessage: string | null;
  refreshRides: () => Promise<void>;
  openAuthModal: (mode: 'login' | 'signup') => void;
  closeAuthModal: () => void;
  login: (user: UserSession) => void;
  logout: () => void;
  openPublishModal: () => void;
  closePublishModal: () => void;
  publishRide: (payload: Record<string, unknown>) => Promise<Ride>;
  openRideModal: (rideId: string) => void;
  closeRideModal: () => void;
  bookRide: (rideId: string, seats: number, paymentMethod: PaymentMethod) => Promise<Booking | null>;
  clearToast: () => void;
  showToast: (message: string) => void;
}

const SahyatraContext = createContext<SahyatraContextValue | null>(null);
const api = new SahyatraApiClient();

export function SahyatraProvider({
  children,
  initialRides,
}: {
  children: ReactNode;
  initialRides: Ride[];
}) {
  const [rides, setRides] = useState<Ride[]>(initialRides);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [user, setUser] = useState<UserSession | null>(null);
  const [authModal, setAuthModal] = useState<AuthModalMode>(null);
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [selectedRideId, setSelectedRideId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('sahyatra_user_v1');
      if (savedUser) setUser(JSON.parse(savedUser) as UserSession);
      const savedBookings = localStorage.getItem('sahyatra_bookings_v1');
      if (savedBookings) setBookings(JSON.parse(savedBookings) as Booking[]);
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const refreshRides = useCallback(async () => {
    const fresh = await api.searchRides();
    setRides(fresh);
  }, []);

  const openAuthModal = useCallback((mode: 'login' | 'signup') => {
    setAuthModal(mode);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModal(null);
  }, []);

  const login = useCallback((profile: UserSession) => {
    setUser(profile);
    try {
      localStorage.setItem('sahyatra_user_v1', JSON.stringify(profile));
    } catch {
      // Ignore
    }
    setAuthModal(null);
    setToastMessage(`Welcome back, ${profile.name}!`);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    try {
      localStorage.removeItem('sahyatra_user_v1');
    } catch {
      // Ignore
    }
    setToastMessage('Signed out of CarPooling.');
  }, []);

  const openPublishModal = useCallback(() => {
    setPublishModalOpen(true);
  }, []);

  const closePublishModal = useCallback(() => {
    setPublishModalOpen(false);
  }, []);

  const openRideModal = useCallback((id: string) => {
    setSelectedRideId(id);
  }, []);

  const closeRideModal = useCallback(() => {
    setSelectedRideId(null);
  }, []);

  const clearToast = useCallback(() => {
    setToastMessage(null);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  const publishRide = useCallback(
    async (payload: Record<string, unknown>) => {
      const created = await api.createRide({
        ...payload,
        driverName: user?.name || 'Verified Driver',
      });
      setRides((prev) => [created, ...prev]);
      setPublishModalOpen(false);
      setToastMessage(`Published ${created.origin} → ${created.destination} ride!`);
      return created;
    },
    [user?.name],
  );

  const bookRide = useCallback(
    async (rideId: string, seats: number, paymentMethod: PaymentMethod) => {
      const { booking } = await api.createBooking({
        rideId,
        seats,
        paymentMethod,
        passengerName: user?.name || 'CarPooling Traveller',
      });

      setRides((prev) =>
        prev.map((r) => (r.id === rideId ? { ...r, seatsLeft: r.seatsLeft - seats } : r)),
      );
      setBookings((prev) => {
        const next = [booking, ...prev];
        try {
          localStorage.setItem('sahyatra_bookings_v1', JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
      setToastMessage(`Booking ${booking.bookingId} confirmed!`);
      return booking;
    },
    [user?.name],
  );

  const contextValue = useMemo<SahyatraContextValue>(
    () => ({
      rides,
      bookings,
      user,
      authModal,
      publishModalOpen,
      selectedRideId,
      toastMessage,
      refreshRides,
      openAuthModal,
      closeAuthModal,
      login,
      logout,
      openPublishModal,
      closePublishModal,
      publishRide,
      openRideModal,
      closeRideModal,
      bookRide,
      clearToast,
      showToast,
    }),
    [
      rides,
      bookings,
      user,
      authModal,
      publishModalOpen,
      selectedRideId,
      toastMessage,
      refreshRides,
      openAuthModal,
      closeAuthModal,
      login,
      logout,
      openPublishModal,
      closePublishModal,
      publishRide,
      openRideModal,
      closeRideModal,
      bookRide,
      clearToast,
      showToast,
    ],
  );

  return (
    <SahyatraContext.Provider value={contextValue}>
      {children}
    </SahyatraContext.Provider>
  );
}

export function useSahyatra(): SahyatraContextValue {
  const ctx = useContext(SahyatraContext);
  if (!ctx) {
    throw new Error('useSahyatra must be used inside SahyatraProvider');
  }
  return ctx;
}
