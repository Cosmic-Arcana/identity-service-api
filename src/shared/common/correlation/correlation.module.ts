import { Global, MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { CorrelationStorage } from './correlation.storage';
import { CorrelationMiddleware } from './correlation.middleware';

@Global()
@Module({
  providers: [CorrelationStorage],
  exports: [CorrelationStorage],
})
export class CorrelationModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(CorrelationMiddleware).forRoutes('*');
  }
}