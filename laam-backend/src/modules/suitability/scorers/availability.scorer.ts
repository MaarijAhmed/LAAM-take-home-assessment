import { Injectable } from '@nestjs/common';
import { ISignalScorer } from './signal-scorer.interface';
import { ScoreSignal } from '../dto/suitability-result.dto';
import { StockDto } from '../../stock/dto/stock.dto';

@Injectable()
export class AvailabilityScorer implements ISignalScorer<StockDto[]> {
  private readonly maxPoints = 30;

  score(allStock: StockDto[]): ScoreSignal {
    const sizesInStock = allStock.filter((stock) => stock.isAvailable).length;

    if (sizesInStock >= 4) {
      return new ScoreSignal(
        'availability',
        30,
        this.maxPoints,
        `${sizesInStock} sizes available`,
      );
    }
    if (sizesInStock >= 2) {
      return new ScoreSignal(
        'availability',
        15,
        this.maxPoints,
        `Limited range — ${sizesInStock} sizes available`,
      );
    }
    if (sizesInStock === 1) {
      return new ScoreSignal(
        'availability',
        5,
        this.maxPoints,
        `Only 1 size available — fragile stock`,
      );
    }
    return new ScoreSignal(
      'availability',
      0,
      this.maxPoints,
      `Out of stock in all sizes`,
    );
  }
}
