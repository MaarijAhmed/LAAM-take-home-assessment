import { Controller, Get, Inject, Param, Query } from '@nestjs/common';
import type { ISuitabilityService } from './interfaces/suitability.service.interface';
import { SUITABILITY_SERVICE } from './interfaces/suitability.service.interface';
import { SuitabilityResult } from './dto/suitability-result.dto';
import { SizeQueryDto } from '../../common/dto/size-query.dto';

@Controller('products/:id/suitability')
export class SuitabilityController {
  constructor(
    @Inject(SUITABILITY_SERVICE)
    private readonly suitabilityService: ISuitabilityService,
  ) {}

  @Get()
  getSuitability(
    @Param('id') id: string,
    @Query() query: SizeQueryDto,
  ): Promise<SuitabilityResult> {
    return this.suitabilityService.getForProduct(id, query.size);
  }
}
