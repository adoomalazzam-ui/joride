import { Controller, Post, Body } from '@nestjs/common';
import { RoutePlanningService, PassengerStop, RouteResult } from './route-planning.service';
import { IsNumber, IsArray, IsDateString, ValidateNested, IsString, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

class PassengerStopDto {
  @IsString()
  passengerId: string;

  @IsNumber()
  pickupLat: number;

  @IsNumber()
  pickupLng: number;

  @IsOptional()
  @IsString()
  pickupAddress?: string;

  @IsOptional()
  @IsNumber()
  seats?: number;
}

class CalculateRouteDto {
  @IsNumber()
  driverStartLat: number;

  @IsNumber()
  driverStartLng: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PassengerStopDto)
  passengers: PassengerStop[];

  @IsDateString()
  departureTime: string;
}

@Controller('route')
export class RouteController {
  constructor(private readonly routePlanningService: RoutePlanningService) {}

  /**
   * POST /api/route/calculate
   * Calculate the optimal pickup order and ETAs for all passengers
   */
  @Post('calculate')
  calculate(@Body() dto: CalculateRouteDto): RouteResult {
    return this.routePlanningService.planRoute(
      dto.driverStartLat,
      dto.driverStartLng,
      dto.passengers,
      new Date(dto.departureTime),
    );
  }
}
