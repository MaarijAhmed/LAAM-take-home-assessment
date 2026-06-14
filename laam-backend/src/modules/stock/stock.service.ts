import { BadRequestException, Injectable } from '@nestjs/common';
import { IStockService } from './interfaces/stock.service.interface';
import { StockDto } from './dto/stock.dto';
import { Product } from '../product/entities/product.entity';

@Injectable()
export class StockService implements IStockService {
  getStockForSize(product: Product, size: string): StockDto {
    const variant = product.variants.find((v) => v.size === size);
    if (!variant) {
      throw new BadRequestException({
        code: 'INVALID_SIZE',
        message: `Size ${size} is not available for product ${product.id}`,
      });
    }
    return new StockDto(variant.id, variant.size, variant.stock);
  }

  getAllStockStatuses(product: Product): StockDto[] {
    return product.variants.map(
      (variant) => new StockDto(variant.id, variant.size, variant.stock),
    );
  }
}
