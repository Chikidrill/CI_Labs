import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './module/app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = app.get(ConfigService);

  app.setGlobalPrefix(
    config.getOrThrow<string>('HTTP_PREFIX'),
  );

  await app.listen(
    config.getOrThrow<string>('HTTP_PORT'),
  );
}

bootstrap();