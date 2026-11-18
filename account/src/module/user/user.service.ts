import * as crypto from 'node:crypto';
import * as argon from 'argon2';

import {
  Inject,
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { Redis } from 'ioredis';

import { SignInDto } from './dto/sign-in.dto.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UserRepository } from './user.repository.js';
import { GetUsersFilterDto } from './dto/get-users-filter.dto.js';
import { UserDto } from './dto/user.dto.js';

import { REDIS_TOKEN } from '../../config/redis/redis.constant.js';

import {
  BalanceChanedStatus,
  EventNameEnum,
  type EventBalanceChangedData,
  type EventTransactionSavedData,
  TransactionType,
} from './user.types.js';
import { KafkaService } from '../../config/kafka/kafka.service.js';

@Injectable()
export class UserService {
  constructor(
    @Inject(REDIS_TOKEN)
    private readonly redis: Redis,
    private readonly userRepository: UserRepository,
    private readonly kafkaService: KafkaService,
  ) {}

  async create(user: CreateUserDto): Promise<void> {
    const userExist = await this.userRepository.checkExistUser({
      phone: user.phone,
      login: user.login,
    });

    if (userExist) {
      throw new ConflictException('User already exist');
    }

    const salt = crypto.randomBytes(32);

    const hash = await argon.hash(user.password, {
      salt,
    });

    await this.userRepository.createUser({
      passwordHash: hash,
      passwordSalt: salt.toString('hex'),
      ...user,
    });
  }

  async findAll(getUserFilterDto: GetUsersFilterDto): Promise<{
    items: UserDto[];
    total: number;
  }> {
    const { items, total } =
      await this.userRepository.findAndCount(getUserFilterDto);

    const dtos = items.map((user) => new UserDto(user));

    return {
      items: dtos,
      total,
    };
  }

  findOne(id: string) {
    return this.userRepository.findById(id);
  }

  update(id: string, updateUserDto: UpdateUserDto) {
    return this.userRepository.updateUser({
      userId: id,
      ...updateUserDto,
    });
  }

  async remove(id: string) {
    const user = await this.userRepository.findById(id);

    await this.redis.del(user!.login);

    return this.userRepository.deleteUser(id);
  }

  async verification({ login, password }: SignInDto): Promise<boolean> {
    const user = await this.userRepository.findByLogin(login);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return argon.verify(user.passwordHash, password);
  }
  async changeBalance(params: EventTransactionSavedData): Promise<void> {
    const { userId, amount, transactionType, transactionId } = params;

    try {
      const { balance } = (await this.userRepository.findById(userId))!;
      let newBalance!: number;

      if (transactionType === TransactionType.DEPOSIT) {
        newBalance = +balance + +amount;
      }

      if (transactionType === TransactionType.WITHDRAWL) {
        newBalance = +balance - +amount;
      }

      if (newBalance < 0) {
        throw new ConflictException('Insufficient funds');
      }

      await this.userRepository.changeBalance({
        userId,
        balance: newBalance.toString(),
      });

      const data: EventBalanceChangedData = {
        transactionId,
        status: BalanceChanedStatus.COMPLETED,
      };

      await this.kafkaService.produce({
        eventName: EventNameEnum.BalanceChanged,
        data,
      });
    } catch (error: unknown) {
      const data: EventBalanceChangedData = {
        transactionId,
        status: BalanceChanedStatus.FAILED,
      };

      await this.kafkaService.produce({
        eventName: EventNameEnum.BalanceChanged,
        data,
      });
    }
  }
}
