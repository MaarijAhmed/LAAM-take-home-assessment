import { ScoreSignal } from '../dto/suitability-result.dto';

export interface ISignalScorer<TInput> {
  score(input: TInput): ScoreSignal;
}
