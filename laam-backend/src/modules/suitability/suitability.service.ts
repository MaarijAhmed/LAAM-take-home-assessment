import { Inject, Injectable } from '@nestjs/common';
import type { ISuitabilityService } from './interfaces/suitability.service.interface';
import {
  ScoreSignal,
  SuitabilityBreakDown,
  SuitabilityResult,
} from './dto/suitability-result.dto';
import type { IStockService } from '../stock/interfaces/stock.service.interface';
import { STOCK_SERVICE } from '../stock/interfaces/stock.service.interface';
import type { IProductService } from '../product/interfaces/product.service.interface';
import { PRODUCT_SERVICE } from '../product/interfaces/product.service.interface';
import { Product } from '../product/entities/product.entity';
import { StockScorer } from './scorers/stock.scorer';
import { DeliveryScorer } from './scorers/delivery.scorer';
import { AvailabilityScorer } from './scorers/availability.scorer';

@Injectable()
export class SuitabilityService implements ISuitabilityService {
  constructor(
    @Inject(STOCK_SERVICE)
    private readonly stockService: IStockService,
    @Inject(PRODUCT_SERVICE)
    private readonly productService: IProductService,
    private readonly stockScorer: StockScorer,
    private readonly deliveryScorer: DeliveryScorer,
    private readonly availabilityScorer: AvailabilityScorer,
  ) {}

  async getForProduct(id: string, size: string): Promise<SuitabilityResult> {
    const product = await this.productService.getById(id);
    return this.calculate(product, size);
  }

  calculate(product: Product, size: string): SuitabilityResult {
    const stockStatus = this.stockService.getStockForSize(product, size);
    const allStock = this.stockService.getAllStockStatuses(product);

    const signals: ScoreSignal[] = [
      this.stockScorer.score(stockStatus),
      this.deliveryScorer.score(product.delivery),
      this.availabilityScorer.score(allStock),
    ];

    const score = signals.reduce((total, signal) => total + signal.points, 0);
    const maxScore = signals.reduce(
      (total, signal) => total + signal.maxPoints,
      0,
    );

    return new SuitabilityResult(
      product.id,
      size,
      stockStatus.isAvailable,
      score,
      maxScore,
      new SuitabilityBreakDown(signals),
    );
  }
}
