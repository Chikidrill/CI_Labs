import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import type { ChangeBalanceParams } from './account.types.js';

@Injectable()
export class InternalAccountService {
  constructor(
    private readonly config: ConfigService,
    private readonly httpService: HttpService,
  ) {}

  async changeBalance(params: ChangeBalanceParams): Promise<void> {
    const url = `${this.config.get<string>('ACCOUNT_URL')}/user/balance`;

    await this.httpService.axiosRef.post(url, params);
  }
}
