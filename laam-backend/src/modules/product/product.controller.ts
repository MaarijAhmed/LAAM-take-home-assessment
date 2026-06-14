import { Controller, Get, Inject, Param } from '@nestjs/common';
import type { IProductService } from './interfaces/product.service.interface';
import { PRODUCT_SERVICE } from './interfaces/product.service.interface';
import { ProductResponseDto } from './dto/product-response.dto';

@Controller('products')
export class ProductController {
  constructor(
    @Inject(PRODUCT_SERVICE)
    private readonly productService: IProductService,
  ) {}

  @Get(':id')
  async getProduct(@Param('id') id: string): Promise<ProductResponseDto> {
    const product = await this.productService.getById(id);
    return new ProductResponseDto(product);
  }
}
