import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { TripsModule } from './trips/trips.module';
import { RequestsModule } from './requests/requests.module';
import { BookingsModule } from './bookings/bookings.module';
import { RouteModule } from './route/route.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    PrismaModule,
    UsersModule,
    TripsModule,
    RequestsModule,
    BookingsModule,
    RouteModule,
  ],
})
export class AppModule {}
