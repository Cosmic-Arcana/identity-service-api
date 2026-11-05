import { Global, Module } from '@nestjs/common';
import { CorrelationStorage } from './correlation.storage';

@Global()
@Module({
  providers: [CorrelationStorage],
  exports: [CorrelationStorage],
})
export class CorrelationModule {}