import { Delivery, Product } from '../entities/product.entity';

export class VariantResponseDto {
  constructor(
    public size: string,
    public stock: number,
  ) {}
}

export class ProductResponseDto {
  id: string;
  name: string;
  brand: string;
  category: string;
  description: string;
  basePrice: number;
  images: string[];
  variants: VariantResponseDto[];
  delivery: Delivery;

  constructor(product: Product) {
    this.id = product.id;
    this.name = product.name;
    this.brand = product.brand;
    this.category = product.category;
    this.description = product.description;
    this.basePrice = product.basePrice;
    this.images = product.images;
    this.variants = product.variants.map(
      (variant) => new VariantResponseDto(variant.size, variant.stock),
    );
    this.delivery = product.delivery;
  }
}
