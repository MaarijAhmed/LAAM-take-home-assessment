import { Module } from '@nestjs/common';
import { PRODUCT_REPOSITORY } from './interfaces/product.repository.interface';
import { PRODUCT_SERVICE } from './interfaces/product.service.interface';
import { JsonProductRepository } from './product.repository';
import { ProductService } from './product.service';
import { ProductController } from './product.controller';

@Module({
  controllers: [ProductController],
  providers: [
    { provide: PRODUCT_REPOSITORY, useClass: JsonProductRepository },
    { provide: PRODUCT_SERVICE, useClass: ProductService },
  ],
  exports: [PRODUCT_SERVICE, PRODUCT_REPOSITORY],
})
export class ProductModule {}
