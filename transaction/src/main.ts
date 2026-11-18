import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './module/app.module.js';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { MicroserviceOptions } from '@nestjs/microservices';
import { kafkaOptionsFactory } from './config/kafka/kafka.config.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Express 5: сохраняем разбор массивов query-параметров из примеров книги.
  app.getHttpAdapter().getInstance().set('query parser', 'extended');
  const config = app.get(ConfigService);

  app.setGlobalPrefix(config.get<string>('HTTP_PREFIX')!);

  app.connectMicroservice<MicroserviceOptions>(kafkaOptionsFactory());

  const configSwagger = new DocumentBuilder()
    .setTitle(`${config.get('SERVICE_NAME')} microservice`)
    .setDescription('API Documentation')
    .addServer(
      `http://${config.get('HTTP_HOST')}:${config.get('HTTP_PORT')}${config.get('HTTP_PREFIX')}`,
    )
    .build();

  const document = SwaggerModule.createDocument(app, configSwagger, {
    ignoreGlobalPrefix: true,
  });
  SwaggerModule.setup(`${config.get('HTTP_PREFIX')}/docs`, app, document);

  await app.startAllMicroservices();
  await app.listen(config.get<string>('HTTP_PORT')!);
}

void bootstrap();
