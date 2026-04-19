import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RoutePlanningService } from '../route/route-planning.service';

@Injectable()
export class TripsService {
  constructor(
    private prisma: PrismaService,
    private routePlanning: RoutePlanningService,
  ) {}

  async findAll(filters: { origin?: string; dest?: string; date?: string }) {
    const where: any = { status: { not: 'CANCELLED' } };

    if (filters.origin) where.originCity = filters.origin;
    if (filters.dest) where.destinationCity = filters.dest;
    if (filters.date) {
      const start = new Date(filters.date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(filters.date);
      end.setHours(23, 59, 59, 999);
      where.departureTime = { gte: start, lte: end };
    }

    const trips = await this.prisma.trip.findMany({
      where,
      include: {
        driver: {
          select: {
            id: true,
            name: true,
            phone: true,
            driverProfile: {
              select: { carType: true, carPlate: true, rating: true, photoUrl: true },
            },
          },
        },
        bookings: { select: { id: true, seats: true } },
      },
      orderBy: { departureTime: 'asc' },
    });

    return trips;
  }

  async findOne(id: string) {
    const trip = await this.prisma.trip.findUnique({
      where: { id },
      include: {
        driver: {
          select: {
            id: true,
            name: true,
            phone: true,
            driverProfile: {
              select: {
                carType: true, carPlate: true, rating: true,
                photoUrl: true, currentLat: true, currentLng: true,
              },
            },
          },
        },
        bookings: {
          include: {
            passenger: { select: { id: true, name: true, phone: true } },
          },
          orderBy: { stopOrder: 'asc' },
        },
      },
    });

    if (!trip) throw new NotFoundException('الرحلة غير موجودة');
    return trip;
  }

  async create(data: {
    driverId: string;
    originCity: string;
    destinationCity: string;
    departureTime: Date;
    totalSeats: number;
    basePrice?: number;
    startLat?: number;
    startLng?: number;
  }) {
    return this.prisma.trip.create({
      data: {
        ...data,
        availableSeats: data.totalSeats,
        status: 'SCHEDULED',
      },
      include: {
        driver: { select: { id: true, name: true, driverProfile: true } },
      },
    });
  }

  async book(tripId: string, passengerId: string, bookingData: {
    seats: number;
    pickupLat: number;
    pickupLng: number;
    pickupAddress?: string;
    dropoffLat: number;
    dropoffLng: number;
    dropoffAddress?: string;
  }) {
    const trip = await this.prisma.trip.findUnique({
      where: { id: tripId },
      include: {
        bookings: true,
        driver: { include: { driverProfile: true } },
      },
    });

    if (!trip) throw new NotFoundException('الرحلة غير موجودة');
    if (trip.availableSeats < bookingData.seats) {
      throw new Error('لا توجد مقاعد كافية في هذه الرحلة');
    }

    // Create the booking
    const booking = await this.prisma.booking.create({
      data: {
        tripId,
        passengerId,
        ...bookingData,
      },
    });

    // Decrement available seats
    await this.prisma.trip.update({
      where: { id: tripId },
      data: { availableSeats: { decrement: bookingData.seats } },
    });

    // Now recalculate ETAs for ALL bookings on this trip
    if (trip.startLat && trip.startLng) {
      await this.recalculateAllETAs(tripId, trip.startLat, trip.startLng, trip.departureTime);
    }

    // Return updated booking with calculated ETA
    return this.prisma.booking.findUnique({
      where: { id: booking.id },
      include: { passenger: true, trip: true },
    });
  }

  /**
   * Recalculate ETAs for all bookings on a trip using route planning service
   */
  async recalculateAllETAs(tripId: string, driverLat: number, driverLng: number, departureTime: Date) {
    const bookings = await this.prisma.booking.findMany({
      where: { tripId },
    });

    if (bookings.length === 0) return;

    const etas = this.routePlanning.recalculateBookingETAs(
      driverLat, driverLng,
      bookings.map((b) => ({
        id: b.id,
        passengerId: b.passengerId,
        pickupLat: b.pickupLat,
        pickupLng: b.pickupLng,
        pickupAddress: b.pickupAddress,
        seats: b.seats,
      })),
      departureTime,
    );

    // Update each booking with new ETA and stop order
    await Promise.all(
      etas.map((eta) =>
        this.prisma.booking.update({
          where: { id: eta.bookingId },
          data: {
            estimatedPickupTime: eta.estimatedPickupTime,
            stopOrder: eta.stopOrder,
          },
        }),
      ),
    );
  }
}
