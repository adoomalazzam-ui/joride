import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { RequestsService } from './requests.service';
import { IsString, IsNumber, IsOptional, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

class CreateRequestDto {
  @IsString()
  passengerId: string;

  @IsString()
  originCity: string;

  @IsString()
  destCity: string;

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

  @IsDateString()
  requestedTime: string;

  @IsNumber()
  @Type(() => Number)
  seats: number;
}

class AcceptRequestDto {
  @IsString()
  driverId: string;
}

@Controller('requests')
export class RequestsController {
  constructor(private readonly requestsService: RequestsService) {}

  /** GET /api/requests?status=PENDING&origin=إربد */
  @Get()
  findAll(
    @Query('status') status?: string,
    @Query('origin') origin?: string,
    @Query('dest') dest?: string,
  ) {
    return this.requestsService.findAll({ status, origin, dest });
  }

  /** GET /api/requests/:id */
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.requestsService.findOne(id);
  }

  /** POST /api/requests */
  @Post()
  create(@Body() dto: CreateRequestDto) {
    return this.requestsService.create({
      ...dto,
      requestedTime: new Date(dto.requestedTime),
    });
  }

  /** POST /api/requests/:id/accept */
  @Post(':id/accept')
  accept(@Param('id') id: string, @Body() dto: AcceptRequestDto) {
    return this.requestsService.accept(id, dto.driverId);
  }

  /** POST /api/requests/:id/reject */
  @Post(':id/reject')
  reject(@Param('id') id: string) {
    return this.requestsService.reject(id);
  }
}
