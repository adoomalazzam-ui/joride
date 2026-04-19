import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany({
      select: { id: true, name: true, phone: true, role: true, driverProfile: true },
    });
  }

  async findOne(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: { driverProfile: true },
    });
  }

  // Simple mock auth - returns user by phone
  async loginByPhone(phone: string) {
    return this.prisma.user.findUnique({
      where: { phone },
      include: { driverProfile: true },
    });
  }
}
