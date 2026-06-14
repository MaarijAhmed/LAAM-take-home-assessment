import { Inject, Injectable } from '@nestjs/common';
import type { IAlternativeService } from './interfaces/alternative.service.interface';
import { AlternativeResult } from './dto/alternative-result.dto';
import type { IProductService } from '../product/interfaces/product.service.interface';
import { PRODUCT_SERVICE } from '../product/interfaces/product.service.interface';
import type { ISuitabilityService } from '../suitability/interfaces/suitability.service.interface';
import { SUITABILITY_SERVICE } from '../suitability/interfaces/suitability.service.interface';

@Injectable()
export class AlternativeService implements IAlternativeService {
  private static readonly MAX_RESULTS = 3;

  constructor(
    @Inject(PRODUCT_SERVICE)
    private readonly productService: IProductService,
    @Inject(SUITABILITY_SERVICE)
    private readonly suitabilityService: ISuitabilityService,
  ) {}

  async getAlternatives(id: string, size: string): Promise<AlternativeResult[]> {
    const product = await this.productService.getById(id);
    const candidates = await this.productService.getByIds(
      product.similarProductIds,
    );

    return candidates
      .filter(
        (candidate) =>
          candidate.id !== product.id &&
          candidate.variants.some(
            (variant) => variant.size === size && variant.stock > 0,
          ),
      )
      .map(
        (candidate) =>
          new AlternativeResult(
            candidate,
            this.suitabilityService.calculate(candidate, size),
          ),
      )
      .sort((a, b) => b.score - a.score)
      .slice(0, AlternativeService.MAX_RESULTS);
  }
}
