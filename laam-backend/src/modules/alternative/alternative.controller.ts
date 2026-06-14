import { Controller, Get, Inject, Param, Query } from '@nestjs/common';
import type { IAlternativeService } from './interfaces/alternative.service.interface';
import { ALTERNATIVE_SERVICE } from './interfaces/alternative.service.interface';
import { AlternativeResult } from './dto/alternative-result.dto';
import { SizeQueryDto } from '../../common/dto/size-query.dto';

@Controller('products/:id/alternatives')
export class AlternativeController {
  constructor(
    @Inject(ALTERNATIVE_SERVICE)
    private readonly alternativeService: IAlternativeService,
  ) {}

  @Get()
  getAlternatives(
    @Param('id') id: string,
    @Query() query: SizeQueryDto,
  ): Promise<AlternativeResult[]> {
    return this.alternativeService.getAlternatives(id, query.size);
  }
}
