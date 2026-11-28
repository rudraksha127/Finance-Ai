import { Module } from '@nestjs/common';
import { TradePlannerController } from './trade-planner.controller';
import { TradePlannerService } from './trade-planner.service';

@Module({
  controllers: [TradePlannerController],
  providers: [TradePlannerService],
  exports: [TradePlannerService],
})
export class TradePlannerModule {}
