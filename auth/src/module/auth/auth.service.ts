import {
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';

import {
  JwtService,
  type JwtSignOptions,
} from '@nestjs/jwt';

import { ConfigService } from '@nestjs/config';

import { InternalAccountService } from '../../internal/account/account.service.js';

import { SignInDto } from './dto/sign-in.dto.js';

import {
  JwtDto,
  RefreshJwtDto,
} from './dto/jwt.dto.js';

import { Redis } from 'ioredis';
import { REDIS_TOKEN } from '../../config/redis/redis.constant.js';

@Injectable()
export class AuthService {
  
  constructor(
    private readonly accountServiceInternal:
      InternalAccountService,

    private readonly jwtService:
      JwtService,

    private readonly config:
      ConfigService,
    @Inject(REDIS_TOKEN)
    private readonly redis: Redis,
  ) {}

  async login(
    params: SignInDto,
  ): Promise<JwtDto> {
    const isPasswordCorrect =
      await this.accountServiceInternal.verification(
        params,
      );

    if (!isPasswordCorrect) {
      throw new UnauthorizedException();
    }

    // получение userId из Redis
    let userId = await this.redis.get(params.login);

    // если в Redis нет userId
    if (!userId) {
      const users =
        await this.accountServiceInternal.GetUsersByFilter({
          login: params.login,
        });

      if (!users.items.length) {
        throw new NotFoundException(
          'User not found',
        );
      }

      userId = users.items[0].userId;

      // сохраняем login -> userId
      await this.redis.set(
        params.login,
        userId,
      );
    }

    const payload = {
      login: params.login,
      userId,
    };

    const algorithm =
      this.config.getOrThrow<string>(
        'JWT_ALG',
      ) as NonNullable<
        JwtSignOptions['algorithm']
      >;

    const accessExpiresIn =
      this.config.getOrThrow<string>(
        'JWT_ACCESS_EXP',
      ) as JwtSignOptions['expiresIn'];

    const refreshExpiresIn =
      this.config.getOrThrow<string>(
        'JWT_REFRESH_EXP',
      ) as JwtSignOptions['expiresIn'];

    const access = this.jwtService.sign(
      payload,
      {
        secret:
          this.config.getOrThrow<string>(
            'JWT_ACCESS_SECRET',
          ),

        algorithm,

        expiresIn: accessExpiresIn,
      },
    );

    const refresh = this.jwtService.sign(
      payload,
      {
        secret:
          this.config.getOrThrow<string>(
            'JWT_REFRESH_SECRET',
          ),

        algorithm,

        expiresIn: refreshExpiresIn,
      },
    );
    return {
      access,
      refresh,
    };
  }

  async refreshToken(
    params: RefreshJwtDto,
  ): Promise<JwtDto> {
    let jwtPayload: {
      userId: string;
      login: string;
    };

    const algorithm =
      this.config.getOrThrow<string>(
        'JWT_ALG',
      ) as NonNullable<
        JwtSignOptions['algorithm']
      >;

    try {
      jwtPayload =
        this.jwtService.verify<{
          userId: string;
          login: string;
        }>(
          params.refresh,
          {
            secret:
              this.config.getOrThrow<string>(
                'JWT_REFRESH_SECRET',
              ),

            algorithms: [
              algorithm,
            ],
          },
        );
    } catch {
      throw new UnauthorizedException();
    }

    const { items: users } =
      await this.accountServiceInternal.GetUsersByFilter({
        userIds: [
          jwtPayload.userId,
        ],
      });

    if (!users.length) {
      throw new NotFoundException(
        'User not found',
      );
    }

    const payload = {
      login: users[0].login,
      userId: users[0].userId,
    };

    const accessExpiresIn =
      this.config.getOrThrow<string>(
        'JWT_ACCESS_EXP',
      ) as JwtSignOptions['expiresIn'];

    const refreshExpiresIn =
      this.config.getOrThrow<string>(
        'JWT_REFRESH_EXP',
      ) as JwtSignOptions['expiresIn'];

    const access = this.jwtService.sign(
      payload,
      {
        secret:
          this.config.getOrThrow<string>(
            'JWT_ACCESS_SECRET',
          ),

        algorithm,

        expiresIn: accessExpiresIn,
      },
    );

    const refresh = this.jwtService.sign(
      payload,
      {
        secret:
          this.config.getOrThrow<string>(
            'JWT_REFRESH_SECRET',
          ),

        algorithm,

        expiresIn: refreshExpiresIn,
      },
    );

    return {
      access,
      refresh,
    };
  }
}