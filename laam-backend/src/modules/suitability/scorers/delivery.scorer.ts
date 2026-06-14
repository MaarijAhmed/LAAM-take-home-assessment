import { Injectable } from '@nestjs/common';
import { ISignalScorer } from './signal-scorer.interface';
import { ScoreSignal } from '../dto/suitability-result.dto';
import { Delivery, DeliveryOption } from '../../product/entities/product.entity';

@Injectable()
export class DeliveryScorer implements ISignalScorer<Delivery> {
  private readonly maxPoints = 30;

  score(delivery: Delivery): ScoreSignal {
    const express = this.pointsFor(delivery.express, true);
    const standard = this.pointsFor(delivery.standard, false);
    const best = express.points >= standard.points ? express : standard;

    return new ScoreSignal('delivery', best.points, this.maxPoints, best.reason);
  }

  private pointsFor(
    option: DeliveryOption,
    isExpress: boolean,
  ): { points: number; reason: string } {
    if (isExpress && option.days <= 2) {
      return { points: 30, reason: `Fast delivery — arrives in ${option.days} day(s)` };
    }
    if (option.days <= 3) {
      return { points: 25, reason: `Arrives in ${option.days} days` };
    }
    if (option.days <= 5) {
      return { points: 15, reason: `Arrives in ${option.days} days` };
    }
    return { points: 5, reason: `Slow delivery — arrives in ${option.days} days` };
  }
}
