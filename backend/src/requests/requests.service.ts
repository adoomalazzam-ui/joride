import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TripsService } from '../trips/trips.service';

@Injectable()
export class RequestsService {
  constructor(
    private prisma: PrismaService,
    private tripsService: TripsService,
  ) {}

  async findAll(filters: { status?: string; origin?: string; dest?: string }) {
    const where: any = {};
    if (filters.status) where.status = filters.status;
    if (filters.origin) where.originCity = filters.origin;
    if (filters.dest) where.destCity = filters.dest;

    return this.prisma.rideRequest.findMany({
      where,
      include: {
        passenger: { select: { id: true, name: true, phone: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const req = await this.prisma.rideRequest.findUnique({
      where: { id },
      include: {
        passenger: { select: { id: true, name: true, phone: true } },
      },
    });
    if (!req) throw new NotFoundException('الطلب غير موجود');
    return req;
  }

  async create(data: {
    passengerId: string;
    originCity: string;
    destCity: string;
    pickupLat: number;
    pickupLng: number;
    pickupAddress?: string;
    dropoffLat: number;
    dropoffLng: number;
    dropoffAddress?: string;
    requestedTime: Date;
    seats: number;
  }) {
    return this.prisma.rideRequest.create({
      data: { ...data, status: 'PENDING' },
      include: {
        passenger: { select: { id: true, name: true, phone: true } },
      },
    });
  }

  /**
   * Driver accepts a ride request.
   * 
   * Business Logic:
   * 1. Mark the request as ACCEPTED
   * 2. Look for an existing SCHEDULED trip by the driver on the same route and day
   * 3. If trip exists → add booking to that trip (no new trip needed)
   * 4. If no trip exists → create a new trip automatically from driver profile
   * 5. Run route planning to calculate/update ETAs for all bookings
   */
  async accept(requestId: string, driverId: string) {
    const request = await this.prisma.rideRequest.findUnique({
      where: { id: requestId },
    });
    if (!request) throw new NotFoundException('الطلب غير موجود');
    if (request.status !== 'PENDING') {
      throw new Error('هذا الطلب لم يعد متاحاً للقبول');
    }

    const driver = await this.prisma.user.findUnique({
      where: { id: driverId },
      include: { driverProfile: true },
    });
    if (!driver || driver.role !== 'DRIVER') {
      throw new Error('معلومات السائق غير صحيحة');
    }

    // Update request status
    await this.prisma.rideRequest.update({
      where: { id: requestId },
      data: { status: 'ACCEPTED' },
    });

    // Try to find an existing trip by this driver on the same route and date
    const requestDate = new Date(request.requestedTime);
    const dayStart = new Date(requestDate);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(requestDate);
    dayEnd.setHours(23, 59, 59, 999);

    let trip = await this.prisma.trip.findFirst({
      where: {
        driverId,
        originCity: request.originCity,
        destinationCity: request.destCity,
        status: 'SCHEDULED',
        departureTime: { gte: dayStart, lte: dayEnd },
        availableSeats: { gte: request.seats },
      },
    });

    // If no existing trip, create one automatically
    if (!trip) {
      trip = await this.tripsService.create({
        driverId,
        originCity: request.originCity,
        destinationCity: request.destCity,
        departureTime: request.requestedTime,
        totalSeats: 4,
        basePrice: 5.0,
        startLat: driver.driverProfile?.currentLat,
        startLng: driver.driverProfile?.currentLng,
      });
    }

    // Create a booking for the passenger on this trip
    await this.tripsService.book(trip.id, request.passengerId, {
      seats: request.seats,
      pickupLat: request.pickupLat,
      pickupLng: request.pickupLng,
      pickupAddress: request.pickupAddress,
      dropoffLat: request.dropoffLat,
      dropoffLng: request.dropoffLng,
      dropoffAddress: request.dropoffAddress,
    });

    // Return the updated trip with all ETAs
    return this.tripsService.findOne(trip.id);
  }

  async reject(requestId: string) {
    const request = await this.prisma.rideRequest.findUnique({ where: { id: requestId } });
    if (!request) throw new NotFoundException('الطلب غير موجود');

    return this.prisma.rideRequest.update({
      where: { id: requestId },
      data: { status: 'REJECTED' },
    });
  }
}
