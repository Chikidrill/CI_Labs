import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { DataSource } from 'typeorm';

import { TransactionService } from './transaction.service.js';
import { TransactionRepository } from './transaction.repository.js';
import { InternalAccountService } from '../../internal/account/account.service.js';
import { KafkaService } from '../../config/kafka/kafka.service.js';
import { EventNameEnum, TransactionType } from './transaction.types.js';
import type { CreateTransactionDto } from './dto/create-transaction.dto.js';
import type { TransactionEntity } from './entities/transaction.entity.js';

describe('TransactionService', () => {
  let transactionService: TransactionService;
  let transactionRepository: TransactionRepository;
  let kafkaService: KafkaService;

  beforeEach(() => {
    transactionRepository = {
      createTransaction: vi.fn(),
    } as unknown as TransactionRepository;

    kafkaService = {
      produce: vi.fn().mockResolvedValue(undefined),
    } as unknown as KafkaService;

    transactionService = new TransactionService(
      transactionRepository,
      {} as DataSource,
      {} as InternalAccountService,
      kafkaService,
    );
  });

  describe('create', () => {
    it('should create transaction', async () => {
      const createTransactionDto: CreateTransactionDto = {
        amount: '100',
        userId: 'userId',
        transactionType: TransactionType.DEPOSIT,
      };

      const createdTransaction: TransactionEntity = {
        id: 'id',
        amount: '100',
        userId: 'userId',
        type: TransactionType.DEPOSIT,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(
        transactionRepository.createTransaction,
      ).mockResolvedValue(createdTransaction);

      await transactionService.create(createTransactionDto);

      expect(
        transactionRepository.createTransaction,
      ).toHaveBeenCalledWith({
        userId: createTransactionDto.userId,
        amount: createTransactionDto.amount,
        type: createTransactionDto.transactionType,
      });

      expect(kafkaService.produce).toHaveBeenCalledWith({
        eventName: EventNameEnum.TransactionSaved,
        data: {
          userId: createTransactionDto.userId,
          amount: createTransactionDto.amount,
          transactionId: createdTransaction.id,
          transactionType: createTransactionDto.transactionType,
        },
      });
    });
  });
});