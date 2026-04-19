import axios from 'axios';
import { Trip, RideRequest, Booking, User, RouteResult } from '@/types';

const API = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
  headers: { 'Content-Type': 'application/json' },
});

// ==================
// Users / Auth
// ==================
export const loginByPhone = (phone: string): Promise<User> =>
  API.post('/users/login', { phone }).then((r) => r.data);

export const getUser = (id: string): Promise<User> =>
  API.get(`/users/${id}`).then((r) => r.data);

// ==================
// Trips
// ==================
export const getTrips = (params?: {
  origin?: string;
  dest?: string;
  date?: string;
}): Promise<Trip[]> =>
  API.get('/trips', { params }).then((r) => r.data);

export const getTrip = (id: string): Promise<Trip> =>
  API.get(`/trips/${id}`).then((r) => r.data);

export const bookTrip = (
  tripId: string,
  data: {
    passengerId: string;
    seats: number;
    pickupLat: number;
    pickupLng: number;
    pickupAddress?: string;
    dropoffLat: number;
    dropoffLng: number;
    dropoffAddress?: string;
  }
): Promise<Booking> =>
  API.post(`/trips/${tripId}/book`, data).then((r) => r.data);

// ==================
// Ride Requests
// ==================
export const getRequests = (params?: {
  status?: string;
  origin?: string;
  dest?: string;
}): Promise<RideRequest[]> =>
  API.get('/requests', { params }).then((r) => r.data);

export const createRequest = (data: {
  passengerId: string;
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
}): Promise<RideRequest> =>
  API.post('/requests', data).then((r) => r.data);

export const acceptRequest = (
  requestId: string,
  driverId: string
): Promise<Trip> =>
  API.post(`/requests/${requestId}/accept`, { driverId }).then((r) => r.data);

export const rejectRequest = (requestId: string): Promise<RideRequest> =>
  API.post(`/requests/${requestId}/reject`).then((r) => r.data);

// ==================
// Route Planning
// ==================
export const calculateRoute = (data: {
  driverStartLat: number;
  driverStartLng: number;
  passengers: Array<{
    passengerId: string;
    pickupLat: number;
    pickupLng: number;
    pickupAddress?: string;
    seats?: number;
  }>;
  departureTime: string;
}): Promise<RouteResult> =>
  API.post('/route/calculate', data).then((r) => r.data);

// ==================
// Bookings
// ==================
export const getBookingsByPassenger = (passengerId: string): Promise<Booking[]> =>
  API.get(`/bookings/passenger/${passengerId}`).then((r) => r.data);

export const getBookingsByTrip = (tripId: string): Promise<Booking[]> =>
  API.get(`/bookings/trip/${tripId}`).then((r) => r.data);
