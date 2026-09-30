import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { AccountModule } from '../../internal/account/account.module.js';

import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

@Module({
  imports: [
    JwtModule.register({}),
    AccountModule,
  ],

  controllers: [
    AuthController,
  ],

  providers: [
    AuthService,
  ],
})
export class AuthModule {}