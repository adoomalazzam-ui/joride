/**
 * Route Planning Service
 * =====================
 * Core intelligence of the Jo Ride system.
 *
 * Responsibilities:
 * - Accept a driver's starting location and a list of passenger pickups
 * - Use a greedy "nearest neighbor" algorithm to order the stops
 * - Calculate estimated pickup time for each passenger based on travel time
 * - Return an ordered route with per-passenger ETAs
 *
 * Algorithm: Greedy Nearest Neighbor
 * Distance: Haversine formula (great-circle distance between two lat/lng points)
 * Speed assumption: 40 km/h (city driving in Irbid/Amman)
 * Upgrade path: Replace Haversine with Google Distance Matrix API
 */

import { Injectable } from '@nestjs/common';

export interface PassengerStop {
  passengerId: string;
  pickupLat: number;
  pickupLng: number;
  pickupAddress?: string;
  seats?: number;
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
  estimatedPickupTime: Date;
}

export interface RouteResult {
  orderedStops: RouteStop[];
  totalDistanceKm: number;
  totalDurationMinutes: number;
}

@Injectable()
export class RoutePlanningService {
  /**
   * Average city speed in km/h used for ETA estimation
   * 40 km/h is realistic for Irbid/Amman urban areas
   */
  private readonly AVERAGE_SPEED_KMH = 40;

  /**
   * Calculate the great-circle distance between two GPS coordinates
   * using the Haversine formula.
   * Returns distance in kilometers.
   */
  haversineDistanceKm(
    lat1: number, lng1: number,
    lat2: number, lng2: number,
  ): number {
    const R = 6371; // Earth radius in km
    const toRad = (deg: number) => (deg * Math.PI) / 180;

    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  /**
   * Convert distance (km) to travel time (minutes)
   * using the configured average speed.
   */
  private distanceToMinutes(distanceKm: number): number {
    return (distanceKm / this.AVERAGE_SPEED_KMH) * 60;
  }

  /**
   * Main route planning method.
   *
   * @param driverStartLat - Driver's starting latitude
   * @param driverStartLng - Driver's starting longitude
   * @param passengers     - List of passenger pickup points
   * @param departureTime  - The trip's scheduled departure time
   *
   * @returns RouteResult with ordered stops and ETAs
   *
   * How it works (Greedy Nearest Neighbor):
   * 1. Start at the driver's location
   * 2. Find the closest unvisited passenger
   * 3. Travel to that passenger → record ETA
   * 4. Mark as visited, set new position to that passenger's coords
   * 5. Repeat until all passengers are visited
   */
  planRoute(
    driverStartLat: number,
    driverStartLng: number,
    passengers: PassengerStop[],
    departureTime: Date,
  ): RouteResult {
    if (!passengers || passengers.length === 0) {
      return { orderedStops: [], totalDistanceKm: 0, totalDurationMinutes: 0 };
    }

    const unvisited = [...passengers];
    const orderedStops: RouteStop[] = [];

    let currentLat = driverStartLat;
    let currentLng = driverStartLng;
    let currentTime = new Date(departureTime);
    let totalDistanceKm = 0;
    let totalDurationMinutes = 0;
    let stopOrder = 1;

    while (unvisited.length > 0) {
      // Find nearest passenger to current position
      let nearestIndex = 0;
      let nearestDistance = Infinity;

      for (let i = 0; i < unvisited.length; i++) {
        const distance = this.haversineDistanceKm(
          currentLat, currentLng,
          unvisited[i].pickupLat, unvisited[i].pickupLng,
        );
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = i;
        }
      }

      const nearest = unvisited[nearestIndex];
      const travelMinutes = this.distanceToMinutes(nearestDistance);

      // Calculate ETA: current time + travel time to this passenger
      const etaDate = new Date(currentTime.getTime() + travelMinutes * 60 * 1000);

      orderedStops.push({
        order: stopOrder,
        passengerId: nearest.passengerId,
        pickupLat: nearest.pickupLat,
        pickupLng: nearest.pickupLng,
        pickupAddress: nearest.pickupAddress,
        seats: nearest.seats,
        distanceFromPrevKm: Math.round(nearestDistance * 10) / 10,
        travelTimeMinutes: Math.round(travelMinutes),
        estimatedPickupTime: etaDate,
      });

      // Update state for next iteration
      currentLat = nearest.pickupLat;
      currentLng = nearest.pickupLng;
      currentTime = etaDate;
      totalDistanceKm += nearestDistance;
      totalDurationMinutes += travelMinutes;
      stopOrder++;

      // Remove from unvisited
      unvisited.splice(nearestIndex, 1);
    }

    return {
      orderedStops,
      totalDistanceKm: Math.round(totalDistanceKm * 10) / 10,
      totalDurationMinutes: Math.round(totalDurationMinutes),
    };
  }

  /**
   * Recalculate and update pickup times for all bookings on a trip.
   * Returns array of { bookingId, estimatedPickupTime, stopOrder }
   */
  recalculateBookingETAs(
    driverStartLat: number,
    driverStartLng: number,
    bookings: Array<{
      id: string;
      passengerId: string;
      pickupLat: number;
      pickupLng: number;
      pickupAddress?: string;
      seats?: number;
    }>,
    departureTime: Date,
  ): Array<{ bookingId: string; estimatedPickupTime: Date; stopOrder: number }> {
    const passengers: PassengerStop[] = bookings.map((b) => ({
      passengerId: b.id, // use booking id as unique key
      pickupLat: b.pickupLat,
      pickupLng: b.pickupLng,
      pickupAddress: b.pickupAddress,
      seats: b.seats,
    }));

    const result = this.planRoute(driverStartLat, driverStartLng, passengers, departureTime);

    return result.orderedStops.map((stop) => ({
      bookingId: stop.passengerId, // was mapped from booking.id
      estimatedPickupTime: stop.estimatedPickupTime,
      stopOrder: stop.order,
    }));
  }
}
