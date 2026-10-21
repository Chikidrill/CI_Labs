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
import GetUserFilterDto from './dto/get-users-filter.dto.js';
import { UserDto } from './dto/user.dto.js';

import { REDIS_TOKEN } from '../../config/redis/redis.constant.js';

import { ChangeBalanceDto } from './dto/change-balance.dto.js';
import { TransactionType } from './user.types.js';
import { BadRequestException } from '@nestjs/common';

@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,

    @Inject(REDIS_TOKEN)
    private readonly redis: Redis,
  ) {}

  async create(user: CreateUserDto): Promise<void> {
    const userExist =
      await this.userRepository.checkExistUser({
        phone: user.phone,
        login: user.login,
      });

    if (userExist) {
      throw new ConflictException(
        'User already exist',
      );
    }

    const salt = crypto.randomBytes(32);

    const hash = await argon.hash(
      user.password,
      {
        salt,
      },
    );

    await this.userRepository.createUser({
      passwordHash: hash,
      passwordSalt: salt.toString('hex'),
      ...user,
    });
  }

  async findAll(
    getUserFilterDto: GetUserFilterDto,
  ): Promise<{
    items: UserDto[];
    total: number;
  }> {
    const { items, total } =
      await this.userRepository.searchAndCount(
        getUserFilterDto,
      );

    const dtos = items.map(
      (user) => new UserDto(user),
    );

    return {
      items: dtos,
      total,
    };
  }

  findOne(id: string) {
    return this.userRepository.findById(id);
  }

  update(
    id: string,
    updateUserDto: UpdateUserDto,
  ) {
    return this.userRepository.updateUser({
      userId: id,
      ...updateUserDto,
    });
  }

  async remove(id: string) {
    const user =
      await this.userRepository.findById(id);

    if (!user) {
      throw new NotFoundException(
        'User not found',
      );
    }

    await this.userRepository.deleteUser(id);

    await this.redis.del(user.login);
  }

  async verification({
    login,
    password,
  }: SignInDto): Promise<boolean> {
    const user =
      await this.userRepository.findByLogin(
        login,
      );

    if (!user) {
      throw new NotFoundException(
        'User not found',
      );
    }

    return argon.verify(
      user.passwordHash,
      password,
    );
  }
  async changeBalance(params: ChangeBalanceDto): Promise<void> {
  const { userId, amount, transactionType } = params;

  const user = await this.userRepository.findById(userId);

  if (!user || user.isDeleted) {
    throw new NotFoundException('User not found');
  }

  const currentBalance = Number(user.balance);
  const amountValue = Number(amount);

  if (!Number.isSafeInteger(amountValue) || amountValue <= 0) {
    throw new BadRequestException('Invalid amount');
  }

  if (!Number.isSafeInteger(currentBalance)) {
    throw new BadRequestException('Invalid balance');
  }

  let newBalance: number;

  if (transactionType === TransactionType.DEPOSIT) {
    newBalance = currentBalance + amountValue;
  } else if (transactionType === TransactionType.WITHDRAWL) {
    newBalance = currentBalance - amountValue;
  } else {
    throw new BadRequestException('Invalid transaction type');
  }

  if (newBalance < 0) {
    throw new ConflictException('Insufficient funds');
  }

  if (!Number.isSafeInteger(newBalance)) {
    throw new BadRequestException('Balance exceeds safe integer range');
  }

  await this.userRepository.changeBalance({
    userId,
    balance: newBalance.toString(),
  });
  }
}