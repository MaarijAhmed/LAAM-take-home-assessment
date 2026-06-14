import { Module } from '@nestjs/common';
import { StockModule } from '../stock/stock.module';
import { ProductModule } from '../product/product.module';
import { SUITABILITY_SERVICE } from './interfaces/suitability.service.interface';
import { SuitabilityService } from './suitability.service';
import { SuitabilityController } from './suitability.controller';
import { StockScorer } from './scorers/stock.scorer';
import { DeliveryScorer } from './scorers/delivery.scorer';
import { AvailabilityScorer } from './scorers/availability.scorer';

@Module({
  imports: [StockModule, ProductModule],
  controllers: [SuitabilityController],
  providers: [
    { provide: SUITABILITY_SERVICE, useClass: SuitabilityService },
    StockScorer,
    DeliveryScorer,
    AvailabilityScorer,
  ],
  exports: [SUITABILITY_SERVICE],
})
export class SuitabilityModule {}
