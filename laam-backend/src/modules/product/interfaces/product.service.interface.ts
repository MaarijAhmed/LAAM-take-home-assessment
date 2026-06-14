import { Product } from '../entities/product.entity';

export const PRODUCT_SERVICE = 'PRODUCT_SERVICE';

export interface IProductService {
  getById(id: string): Promise<Product>;
  getByIds(ids: string[]): Promise<Product[]>;
  getByCategory(category: string): Promise<Product[]>;
}
