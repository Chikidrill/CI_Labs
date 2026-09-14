import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './module/app.module.js';
import { DocumentBuilder, SwaggerModule} from '@nestjs/swagger'

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = app.get(ConfigService);

  app.setGlobalPrefix(
    config.getOrThrow<string>('HTTP_PREFIX'),
  );

  const configSwagger = new DocumentBuilder()
    .setTitle(`${config.get('SERVICE_NAME')} microservice`)
    .setDescription('API Documentation')
    .addServer(
      `http://${config.get('HTTP_POST')}:${config.get('HTTP_PORT')}${config.get('HTTP_PREFIX')}`
    )
    .build();
  
    const document = SwaggerModule.createDocument(app, configSwagger);
    SwaggerModule.setup(`${config.get('HTTP_PREFIX')}/docs`, app, document);
  await app.listen(
    config.getOrThrow<string>('HTTP_PORT'),
  );
}

bootstrap();