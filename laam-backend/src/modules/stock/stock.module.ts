import { Module } from '@nestjs/common';
import { STOCK_SERVICE } from './interfaces/stock.service.interface';
import { StockService } from './stock.service';

@Module({
  providers: [{ provide: STOCK_SERVICE, useClass: StockService }],
  exports: [STOCK_SERVICE],
})
export class StockModule {}
