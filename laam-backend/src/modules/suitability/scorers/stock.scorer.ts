import { Injectable } from '@nestjs/common';
import { ISignalScorer } from './signal-scorer.interface';
import { ScoreSignal } from '../dto/suitability-result.dto';
import { StockDto } from '../../stock/dto/stock.dto';

@Injectable()
export class StockScorer implements ISignalScorer<StockDto> {
  private readonly maxPoints = 40;

  score(stock: StockDto): ScoreSignal {
    const { quantity, size } = stock;

    if (quantity > 5) {
      return new ScoreSignal(
        'stock',
        40,
        this.maxPoints,
        `In stock — ${quantity} available in size ${size}`,
      );
    }
    if (quantity >= 2) {
      return new ScoreSignal(
        'stock',
        25,
        this.maxPoints,
        `Low stock — only ${quantity} left in size ${size}`,
      );
    }
    if (quantity === 1) {
      return new ScoreSignal(
        'stock',
        10,
        this.maxPoints,
        `Almost gone — only 1 left in size ${size}`,
      );
    }
    return new ScoreSignal(
      'stock',
      0,
      this.maxPoints,
      `Out of stock in size ${size}`,
    );
  }
}
