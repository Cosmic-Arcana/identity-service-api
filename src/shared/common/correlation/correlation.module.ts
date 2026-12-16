import { Global, MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { CorrelationStorage } from './correlation.storage.js';
import { CorrelationMiddleware } from './correlation.middleware.js';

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
