import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import {
  DocumentBuilder,
  SwaggerModule,
} from '@nestjs/swagger';

import { AppModule } from './module/app.module.js';

import { MicroserviceOptions } from '@nestjs/microservices';
import { redisOptionsFactory } from './config/redis.config.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = app.get(ConfigService);
  app.connectMicroservice<MicroserviceOptions>(redisOptionsFactory());
  const serviceName =
    config.getOrThrow<string>('SERVICE_NAME');

  const host =
    config.getOrThrow<string>('HTTP_HOST');

  const port =
    config.getOrThrow<string>('HTTP_PORT');

  const prefix =
    config.getOrThrow<string>('HTTP_PREFIX');

  app.setGlobalPrefix(prefix);

  const configSwagger = new DocumentBuilder()
    .setTitle(`${serviceName} microservice`)
    .setDescription('API Documentation')
    .addServer(`http://${host}:${port}${prefix}`)
    .build();

  const document = SwaggerModule.createDocument(
    app,
    configSwagger,
  );

  SwaggerModule.setup(
    `${prefix}/docs`,
    app,
    document,
  );

  await app.listen(port);
}

bootstrap();