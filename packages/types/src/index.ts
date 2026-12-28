export type DepartureBucket = 'early' | 'morning' | 'afternoon' | 'evening';

export type UserRole = 'PASSENGER' | 'DRIVER' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  phone: string;
  email?: string;
  role: UserRole;
  verified: boolean;
  aadhaarVerified: boolean;
  dlVerified: boolean;
  avatar?: string;
  rating: number;
  reviewCount: number;
  tripsCompleted: number;
  joinedYear: number;
  bio?: string;
}

export interface Vehicle {
  id: string;
  model: string;
  ac: boolean;
  color: string;
  registration: string;
  luggage: 'Small bag' | 'Medium bag' | 'Large bag';
}

export interface Ride {
  id: string;
  origin: string;
  pickupPoint: string;
  destination: string;
  dropoffPoint: string;
  via: string;
  departureTime: string;
  departureMinutes: number;
  arrivalTime: string;
  duration: string;
  date: string;
  pricePerSeat: number;
  seatsTotal: number;
  seatsLeft: number;
  instantBook: boolean;
  featured?: boolean;
  driver: User;
  vehicle: Vehicle;
  preferences: string[];
}

export interface PopularRoute {
  id: string;
  origin: string;
  destination: string;
  highway: string;
  duration: string;
  ridesToday: number;
  priceFrom: number;
}

export type PaymentMethod = 'UPI' | 'Card' | 'Net Banking';
export type BookingStatus = 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';

export interface Booking {
  id: string;
  bookingId: string;
  rideId: string;
  passengerId: string;
  passengerName: string;
  origin: string;
  destination: string;
  pickupPoint: string;
  dropoffPoint: string;
  date: string;
  departureTime: string;
  driverName: string;
  seats: number;
  totalPrice: number;
  paymentMethod: PaymentMethod;
  status: BookingStatus;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  bookingId: string;
  amount: number;
  currency: 'INR';
  method: PaymentMethod;
  status: 'PAID' | 'REFUNDED' | 'PENDING';
  transactionRef: string;
  createdAt: string;
}

export interface RideSearchQuery {
  from?: string;
  to?: string;
  date?: string;
  seats?: number;
}
