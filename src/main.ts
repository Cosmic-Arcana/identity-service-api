import { ConsoleLogger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { IdentityModule } from './identity/identity.module.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(IdentityModule, { bufferLogs: true });
  app.useLogger(new ConsoleLogger({ json: true, timestamp: true }));
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
  app.enableShutdownHooks();
  const port = Number(process.env.HTTP_PORT ?? process.env.PORT ?? 3006);
  await app.listen(port);
}

void bootstrap();
