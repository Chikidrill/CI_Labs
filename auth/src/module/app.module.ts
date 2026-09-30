import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AuthModule } from './auth/auth.module.js';
import { ClientsModule } from '@nestjs/microservices';
import { redisOptionsFactory } from '../config/redis.config.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    AuthModule,
    ClientsModule.register([
      {
        ...redisOptionsFactory(),
        name: 'REDIS',
      },
    ]),
  ],
})
export class AppModule {}