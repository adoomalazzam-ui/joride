import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async findByPassenger(passengerId: string) {
    return this.prisma.booking.findMany({
      where: { passengerId },
      include: {
        trip: {
          include: {
            driver: {
              select: { name: true, phone: true, driverProfile: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByTrip(tripId: string) {
    return this.prisma.booking.findMany({
      where: { tripId },
      include: {
        passenger: { select: { id: true, name: true, phone: true } },
      },
      orderBy: { stopOrder: 'asc' },
    });
  }
}
