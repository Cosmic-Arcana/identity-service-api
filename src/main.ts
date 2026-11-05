import { NestFactory } from '@nestjs/core';
import { ConsoleLogger, Logger, ValidationPipe } from '@nestjs/common';
import { IdentityModule } from './identity.module';
import identityConfig, { IdentityConfig } from './identity.config';

async function bootstrap() {

  const app = await NestFactory.create(IdentityModule, {
    logger: new ConsoleLogger({ json: true, timestamp: true })
  });

  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );

  const cfg = app.get<IdentityConfig>(identityConfig.KEY);
  console.log(`identity issuer: ${cfg.issuer}`);

  await app.listen(process.env.PORT ?? 3005);
}
void bootstrap();