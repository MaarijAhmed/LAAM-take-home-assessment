export class StockDto {
  variantId: string;
  size: string;
  quantity: number;
  isAvailable: boolean;
  isLow: boolean;
  isUrgent: boolean;

  constructor(variantId: string, size: string, quantity: number) {
    this.variantId = variantId;
    this.size = size;
    this.quantity = quantity;
    this.isAvailable = quantity > 0;
    this.isLow = quantity >= 2 && quantity <= 5;
    this.isUrgent = quantity === 1;
  }
}
