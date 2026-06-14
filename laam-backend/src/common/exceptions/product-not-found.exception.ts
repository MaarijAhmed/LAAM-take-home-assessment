import { NotFoundException } from '@nestjs/common';

export class ProductNotFoundException extends NotFoundException {
  constructor(id: string) {
    super({
      code: 'PRODUCT_NOT_FOUND',
      message: `Product with id ${id} does not exist`,
    });
  }
}
