export class ScoreSignal {
  constructor(
    public name: string,
    public points: number,
    public maxPoints: number,
    public reason: string,
  ) {}
}

export class SuitabilityBreakDown {
  constructor(public signals: ScoreSignal[]) {}
}

export class SuitabilityResult {
  constructor(
    public productId: string,
    public size: string,
    public available: boolean,
    public score: number,
    public maxScore: number,
    public breakdown: SuitabilityBreakDown,
  ) {}
}
