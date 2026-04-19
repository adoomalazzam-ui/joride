import { Controller, Get, Param } from '@nestjs/common';
import { BookingsService } from './bookings.service';

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  /** GET /api/bookings/passenger/:id */
  @Get('passenger/:id')
  findByPassenger(@Param('id') id: string) {
    return this.bookingsService.findByPassenger(id);
  }

  /** GET /api/bookings/trip/:id */
  @Get('trip/:id')
  findByTrip(@Param('id') id: string) {
    return this.bookingsService.findByTrip(id);
  }
}
