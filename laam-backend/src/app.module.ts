import { Module } from '@nestjs/common';
import { ProductModule } from './modules/product/product.module';
import { StockModule } from './modules/stock/stock.module';
import { SuitabilityModule } from './modules/suitability/suitability.module';
import { AlternativeModule } from './modules/alternative/alternative.module';

@Module({
  imports: [ProductModule, StockModule, SuitabilityModule, AlternativeModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
