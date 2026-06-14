import { AlternativeResult } from '../dto/alternative-result.dto';

export const ALTERNATIVE_SERVICE = 'ALTERNATIVE_SERVICE';

export interface IAlternativeService {
  getAlternatives(id: string, size: string): Promise<AlternativeResult[]>;
}
