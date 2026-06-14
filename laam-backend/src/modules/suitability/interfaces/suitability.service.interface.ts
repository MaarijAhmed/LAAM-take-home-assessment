import { Product } from '../../product/entities/product.entity';
import { SuitabilityResult } from '../dto/suitability-result.dto';

export const SUITABILITY_SERVICE = 'SUITABILITY_SERVICE';

export interface ISuitabilityService {
  calculate(product: Product, size: string): SuitabilityResult;
  getForProduct(id: string, size: string): Promise<SuitabilityResult>;
}
