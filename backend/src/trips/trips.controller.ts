import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { TripsService } from './trips.service';
import { IsNumber, IsString, IsOptional, IsDateString, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

class BookTripDto {
  @IsString()
  passengerId: string;

  @IsNumber()
  @Type(() => Number)
  seats: number;

  @IsNumber()
  @Type(() => Number)
  pickupLat: number;

  @IsNumber()
  @Type(() => Number)
  pickupLng: number;

  @IsOptional()
  @IsString()
  pickupAddress?: string;

  @IsNumber()
  @Type(() => Number)
  dropoffLat: number;

  @IsNumber()
  @Type(() => Number)
  dropoffLng: number;

  @IsOptional()
  @IsString()
  dropoffAddress?: string;
}

@Controller('trips')
export class TripsController {
  constructor(private readonly tripsService: TripsService) {}

  /** GET /api/trips?origin=إربد&dest=عمان&date=2026-04-20 */
  @Get()
  findAll(
    @Query('origin') origin?: string,
    @Query('dest') dest?: string,
    @Query('date') date?: string,
  ) {
    return this.tripsService.findAll({ origin, dest, date });
  }

  /** GET /api/trips/:id */
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.tripsService.findOne(id);
  }

  /** POST /api/trips/:id/book */
  @Post(':id/book')
  book(@Param('id') tripId: string, @Body() dto: BookTripDto) {
    return this.tripsService.book(tripId, dto.passengerId, dto);
  }
}
