import { Module } from '@nestjs/common';
import { RoutePlanningService } from './route-planning.service';
import { RouteController } from './route.controller';

@Module({
  providers: [RoutePlanningService],
  controllers: [RouteController],
  exports: [RoutePlanningService],
})
export class RouteModule {}
