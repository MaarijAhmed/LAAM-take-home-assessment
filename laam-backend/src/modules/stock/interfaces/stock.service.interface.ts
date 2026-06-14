import { Product } from '../../product/entities/product.entity';
import { StockDto } from '../dto/stock.dto';

export const STOCK_SERVICE = 'STOCK_SERVICE';

export interface IStockService {
  getStockForSize(product: Product, size: string): StockDto;
  getAllStockStatuses(product: Product): StockDto[];
}
