import { Product } from '../../product/entities/product.entity';
import { SuitabilityResult } from '../../suitability/dto/suitability-result.dto';

export class AlternativeResult {
  productId: string;
  name: string;
  brand: string;
  basePrice: number;
  image: string;
  score: number;
  maxScore: number;

  constructor(product: Product, suitability: SuitabilityResult) {
    this.productId = product.id;
    this.name = product.name;
    this.brand = product.brand;
    this.basePrice = product.basePrice;
    this.image = product.images[0];
    this.score = suitability.score;
    this.maxScore = suitability.maxScore;
  }
}
