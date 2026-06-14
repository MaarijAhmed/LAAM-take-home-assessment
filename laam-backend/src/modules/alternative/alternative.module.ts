import { Module } from '@nestjs/common';
import { ProductModule } from '../product/product.module';
import { SuitabilityModule } from '../suitability/suitability.module';
import { ALTERNATIVE_SERVICE } from './interfaces/alternative.service.interface';
import { AlternativeService } from './alternative.service';
import { AlternativeController } from './alternative.controller';

@Module({
  imports: [ProductModule, SuitabilityModule],
  controllers: [AlternativeController],
  providers: [{ provide: ALTERNATIVE_SERVICE, useClass: AlternativeService }],
  exports: [ALTERNATIVE_SERVICE],
})
export class AlternativeModule {}
