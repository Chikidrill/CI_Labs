import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from './entities/user.entity.js';
import { Brackets, DeepPartial, Repository, SelectQueryBuilder } from 'typeorm';
import { CheckExistUserParams, SearchUserParams } from './user.types.js';
import { ChangeBalanceParams } from './user.types.js';

export class UserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  async createUser<T extends DeepPartial<UserEntity>>(
    entity: T,
  ): Promise<UserEntity> {
    return this.userRepository.save(entity);
  }

  async findById(userId: string): Promise<UserEntity | undefined> {
  return (await this.userRepository.findOneBy({ userId })) ?? undefined;
  }

  async findByLogin(login: string): Promise<UserEntity | null> {
    return this.userRepository.findOneBy({
      login,
      isDeleted: false,
    });
  }


  
  async searchAndCount(
    params: SearchUserParams,
  ): Promise<{ items: UserEntity[]; total: number }> {
    const [items, total] = await this.qb(params).getManyAndCount();

    return { items, total };
  }

  async updateUser(params: DeepPartial<UserEntity>): Promise<void> {
  const { balance, ...updateUser } = params;

  await this.userRepository.update(
    { userId: params.userId },
    updateUser,
  );
  }

  async deleteUser(userId: string): Promise<void> {
    await this.userRepository.update(
      { userId },
      { isDeleted: true },
    );
  }
  async checkExistUser(
    params: CheckExistUserParams,
    alias = 'user',
  ): Promise<boolean> {
    const query = this.userRepository.createQueryBuilder(alias);

    query.where(
      new Brackets((qb) => {
        qb.where(`${alias}.login = :login`, {
          login: params.login,
        }).orWhere(`${alias}.phone = :phone`, {
          phone: params.phone,
        });
      }),
    );

    query.andWhere(`${alias}.isDeleted = :isDeleted`, {
      isDeleted: false,
    });

    const result = await query.getOne();
    return result !== null;
  }

  async changeBalance(params: ChangeBalanceParams): Promise<void> {
  const { userId, balance } = params;

  await this.userRepository.update(
    { userId },
    { balance },
  );
  }

  qb(
    params: SearchUserParams = {},
    alias = 'user',
  ): SelectQueryBuilder<UserEntity> {
    const query = this.userRepository.createQueryBuilder(alias);
    query.andWhere(`${alias}.isDeleted = :isDeleted`, {
      isDeleted: false,
    });
    if (params?.userIds?.length) {
      query.andWhere(`${alias}.userId in (:...userIds)`, {
        userIds: params.userIds,
      });
    }

    if (params?.phones?.length) {
      query.andWhere(`${alias}.phone in (:...phones)`, {
        phones: params.phones,
      });
    }

    if (params?.login) {
      query.andWhere(
        `${alias}.login = :login`,
        {
          login: params.login,
        },
      );
    }
    if (params.take) {
      query.take(params.take);
    }

    if (params.skip) {
      query.skip(params.skip);
    }

    return query;
  }
}