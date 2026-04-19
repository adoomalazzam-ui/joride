// ============================================
// Shared TypeScript types for the Jo Ride app
// ============================================

export type UserRole = 'PASSENGER' | 'DRIVER' | 'ADMIN';
export type TripStatus = 'SCHEDULED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
export type RequestStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED';
export type Direction = 'إربد → عمان' | 'عمان → إربد';

export interface DriverProfile {
  id: string;
  carType: string;
  carPlate: string;
  currentLat?: number;
  currentLng?: number;
  photoUrl?: string;
  rating: number;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  role: UserRole;
  driverProfile?: DriverProfile;
}

export interface Booking {
  id: string;
  tripId: string;
  passengerId: string;
  passenger?: User;
  seats: number;
  pickupLat: number;
  pickupLng: number;
  pickupAddress?: string;
  dropoffLat: number;
  dropoffLng: number;
  dropoffAddress?: string;
  estimatedPickupTime?: string; // ISO date string
  stopOrder?: number;
}

export interface Trip {
  id: string;
  driverId: string;
  driver: User;
  originCity: string;
  destinationCity: string;
  departureTime: string; // ISO date string
  totalSeats: number;
  availableSeats: number;
  status: TripStatus;
  basePrice: number;
  startLat?: number;
  startLng?: number;
  bookings?: Booking[];
}

export interface RideRequest {
  id: string;
  passengerId: string;
  passenger?: User;
  originCity: string;
  destCity: string;
  pickupLat: number;
  pickupLng: number;
  pickupAddress?: string;
  dropoffLat: number;
  dropoffLng: number;
  dropoffAddress?: string;
  requestedTime: string;
  seats: number;
  status: RequestStatus;
  createdAt: string;
}

export interface RouteStop {
  order: number;
  passengerId: string;
  pickupLat: number;
  pickupLng: number;
  pickupAddress?: string;
  seats?: number;
  distanceFromPrevKm: number;
  travelTimeMinutes: number;
  estimatedPickupTime: string;
}

export interface RouteResult {
  orderedStops: RouteStop[];
  totalDistanceKm: number;
  totalDurationMinutes: number;
}
