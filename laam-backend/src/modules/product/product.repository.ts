import { Injectable } from '@nestjs/common';
import { readFileSync } from 'fs';
import { join } from 'path';
import { IProductRepository } from './interfaces/product.repository.interface';
import { Product } from './entities/product.entity';

@Injectable()
export class JsonProductRepository implements IProductRepository {
  private readonly products: Product[];

  constructor() {
    const filePath = join(process.cwd(), 'src', 'data', 'products.json');
    const rows = JSON.parse(readFileSync(filePath, 'utf-8')) as Product[];
    this.products = rows.map((row) => new Product(row));
  }

  async findById(id: string): Promise<Product | null> {
    return this.products.find((product) => product.id === id) ?? null;
  }

  async findByIds(ids: string[]): Promise<Product[]> {
    const wanted = new Set(ids);
    return this.products.filter((product) => wanted.has(product.id));
  }

  async findByCategory(category: string): Promise<Product[]> {
    return this.products.filter((product) => product.category === category);
  }
}
