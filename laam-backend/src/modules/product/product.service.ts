import { Inject, Injectable } from '@nestjs/common';
import type { IProductService } from './interfaces/product.service.interface';
import type { IProductRepository } from './interfaces/product.repository.interface';
import { PRODUCT_REPOSITORY } from './interfaces/product.repository.interface';
import { Product } from './entities/product.entity';
import { ProductNotFoundException } from '../../common/exceptions/product-not-found.exception';

@Injectable()
export class ProductService implements IProductService {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly repository: IProductRepository,
  ) {}

  async getById(id: string): Promise<Product> {
    const product = await this.repository.findById(id);
    if (!product) {
      throw new ProductNotFoundException(id);
    }
    return product;
  }

  async getByIds(ids: string[]): Promise<Product[]> {
    const uniqueIds = [...new Set(ids)];
    const found = await this.repository.findByIds(uniqueIds);
    const byId = new Map(found.map((product) => [product.id, product]));

    return uniqueIds
      .map((id) => byId.get(id))
      .filter((product): product is Product => product !== undefined);
  }

  async getByCategory(category: string): Promise<Product[]> {
    const normalised = category.trim().toLowerCase();
    return this.repository.findByCategory(normalised);
  }
}
