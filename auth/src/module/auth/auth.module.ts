import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { AccountModule } from '../../internal/account/account.module.js';

import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { RedisModule } from '../../config/redis/redis.module.js';
import Redis from 'ioredis';
@Module({
  imports: [
    JwtModule.register({}),
    AccountModule,
    RedisModule,
  ],

  controllers: [
    AuthController,
  ],

  providers: [
    AuthService,
  ],
})
export class AuthModule {}