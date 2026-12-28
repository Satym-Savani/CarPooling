export interface BackendUser {
  id: string;
  name: string;
  phone: string;
  email?: string;
  role: 'PASSENGER' | 'DRIVER' | 'ADMIN';
  verified: boolean;
  aadhaarVerified: boolean;
  dlVerified: boolean;
  avatar: string;
  rating: number;
  reviewCount: number;
  tripsCompleted: number;
  joinedYear: number;
  bio?: string;
}

export interface BackendRide {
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
  driver: BackendUser;
  vehicle: {
    id: string;
    model: string;
    ac: boolean;
    color: string;
    registration: string;
    luggage: 'Small bag' | 'Medium bag' | 'Large bag';
  };
  preferences: string[];
}

export interface BackendBooking {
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
  paymentMethod: 'UPI' | 'Card' | 'Net Banking';
  status: 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
  createdAt: string;
}

export interface BackendPayment {
  id: string;
  bookingId: string;
  amount: number;
  currency: 'INR';
  method: 'UPI' | 'Card' | 'Net Banking';
  status: 'PAID' | 'REFUNDED' | 'PENDING';
  transactionRef: string;
  createdAt: string;
}

export const seedUsers: BackendUser[] = [
  {
    id: 'drv-aarav',
    name: 'Aarav Patel',
    phone: '+91 98250 11223',
    role: 'DRIVER',
    verified: true,
    aadhaarVerified: true,
    dlVerified: true,
    avatar: '/images/driver_aarav.jpg',
    rating: 4.9,
    reviewCount: 38,
    tripsCompleted: 64,
    joinedYear: 2024,
    bio: 'Software architect driving regularly between Ahmedabad and Mumbai.',
  },
  {
    id: 'drv-priya',
    name: 'Priya Mehta',
    phone: '+91 98250 44556',
    role: 'DRIVER',
    verified: true,
    aadhaarVerified: true,
    dlVerified: true,
    avatar: '/images/driver_priya.jpg',
    rating: 4.8,
    reviewCount: 24,
    tripsCompleted: 41,
    joinedYear: 2025,
    bio: 'Design consultant making bi-weekly client trips to Thane.',
  },
  {
    id: 'drv-rohan',
    name: 'Rohan Desai',
    phone: '+91 98250 77889',
    role: 'DRIVER',
    verified: true,
    aadhaarVerified: true,
    dlVerified: true,
    avatar: '/images/driver_rohan.jpg',
    rating: 4.7,
    reviewCount: 51,
    tripsCompleted: 89,
    joinedYear: 2023,
    bio: 'Frequent Gujarat–Maharashtra traveller with a spacious Ertiga.',
  },
];

export const memoryStore: {
  users: BackendUser[];
  rides: BackendRide[];
  bookings: BackendBooking[];
  payments: BackendPayment[];
} = {
  users: [...seedUsers],
  rides: [
    {
      id: 'ride-1',
      origin: 'Ahmedabad',
      pickupPoint: 'CTM Express Highway',
      destination: 'Mumbai',
      dropoffPoint: 'Borivali East',
      via: 'Via Vadodara · Surat',
      departureTime: '7:00 AM',
      departureMinutes: 420,
      arrivalTime: '2:00 PM',
      duration: '7h 00m',
      date: '2026-12-28',
      pricePerSeat: 650,
      seatsTotal: 4,
      seatsLeft: 3,
      instantBook: true,
      featured: true,
      driver: seedUsers[0],
      vehicle: {
        id: 'veh-1',
        model: 'Honda City ZX',
        ac: true,
        color: 'Platinum White',
        registration: 'GJ-01-WK-4821',
        luggage: 'Medium bag',
      },
      preferences: ['No smoking', 'Air conditioned', 'Max 2 in back seat', 'UPI accepted'],
    },
    {
      id: 'ride-2',
      origin: 'Ahmedabad',
      pickupPoint: 'SG Highway (Iskcon)',
      destination: 'Mumbai',
      dropoffPoint: 'Thane West',
      via: 'Via Anand · Bharuch · Vapi',
      departureTime: '6:15 AM',
      departureMinutes: 375,
      arrivalTime: '1:30 PM',
      duration: '7h 15m',
      date: '2026-12-28',
      pricePerSeat: 620,
      seatsTotal: 4,
      seatsLeft: 2,
      instantBook: false,
      driver: seedUsers[1],
      vehicle: {
        id: 'veh-2',
        model: 'Hyundai Creta SX',
        ac: true,
        color: 'Titan Grey',
        registration: 'GJ-01-RX-9012',
        luggage: 'Medium bag',
      },
      preferences: ['No smoking', 'Air conditioned', 'Female-friendly'],
    },
    {
      id: 'ride-3',
      origin: 'Ahmedabad',
      pickupPoint: 'Paldi Cross Road',
      destination: 'Mumbai',
      dropoffPoint: 'Bandra West',
      via: 'Via Vadodara · Surat · Valsad',
      departureTime: '9:30 AM',
      departureMinutes: 570,
      arrivalTime: '5:00 PM',
      duration: '7h 30m',
      date: '2026-12-28',
      pricePerSeat: 700,
      seatsTotal: 4,
      seatsLeft: 4,
      instantBook: true,
      driver: seedUsers[2],
      vehicle: {
        id: 'veh-3',
        model: 'Maruti Ertiga ZXi',
        ac: true,
        color: 'Magma Grey',
        registration: 'GJ-05-JM-3310',
        luggage: 'Large bag',
      },
      preferences: ['No smoking', 'Air conditioned', 'USB charging'],
    },
  ],
  bookings: [],
  payments: [],
};
