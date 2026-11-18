import { NestFactory } from '@nestjs/core';
import { ConsoleLogger, Logger, ValidationPipe } from '@nestjs/common';
import { IdentityModule } from './identity/identity.module';
import { config } from './shared/common/env/config';

async function bootstrap() {

  const app = await NestFactory.create(IdentityModule, {
    logger: new ConsoleLogger({ json: true, timestamp: true })
  });

  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );

  Logger.log({ message: 'identity issuer configured', issuer: config.issuer }, 'Bootstrap');

  await app.listen(process.env.PORT ?? 3005);
}
void bootstrap();