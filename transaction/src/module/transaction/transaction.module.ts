import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';

import { TransactionEntity } from './entities/transaction.entity.js';
import { TransactionRepository } from './transaction.repository.js';
import { TransactionService } from './transaction.service.js';
import { TransactionController } from './transaction.controller.js';
import { InternalAccountModule } from '../../internal/account/account.module.js';
import { KafkaModule } from '../../config/kafka/kafka.module.js';
import { TransactionKafkaController } from './transaction.kafka-controller.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([TransactionEntity]),
    InternalAccountModule,
    ConfigModule,
    KafkaModule,
  ],
  controllers: [TransactionController, TransactionKafkaController],
  providers: [TransactionService, TransactionRepository],
})
export class TransactionModule {}
