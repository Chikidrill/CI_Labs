import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

import { TransactionRepository } from './transaction.repository.js';
import { CreateTransactionDto } from './dto/create-transaction.dto.js';
import { TransactionDto } from './dto/transaction.dto.js';
import { GetTransactionsFilterDto } from './dto/get-transactions-filter.dto.js';
import {
  BalanceChanedStatus,
  EventNameEnum,
  type EventBalanceChangedData,
  type EventTransactionSavedData,
  TransactionStatus,
  TransactionType,
} from './transaction.types.js';
import { InternalAccountService } from '../../internal/account/account.service.js';
import { KafkaService } from '../../config/kafka/kafka.service.js';

@Injectable()
export class TransactionService {
  constructor(
    private readonly transactionRepository: TransactionRepository,
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly internalAccountService: InternalAccountService,
    private readonly kafkaService: KafkaService,
  ) {}

  async create(params: CreateTransactionDto): Promise<void> {
    const { userId, amount, transactionType, recipient } = params;

    if (transactionType === TransactionType.TRANSFER && recipient) {
      return this.createTransferTransaction(params);
    }

    const transaction = await this.transactionRepository.createTransaction({
      userId,
      amount,
      type: transactionType,
    });

    const data: EventTransactionSavedData = {
      userId,
      amount,
      transactionId: transaction.id,
      transactionType: transactionType!,
    };

    this.kafkaService.produce({
      eventName: EventNameEnum.TransactionSaved,
      data,
    });
  }

  async createTransferTransaction(params: CreateTransactionDto): Promise<void> {
    const { userId, amount, transactionType, recipient } = params;

    const transactionWithdrawl =
      await this.transactionRepository.createTransaction({
        userId,
        amount: '-' + amount,
        type: transactionType,
      });

    const dataWithdrawl: EventTransactionSavedData = {
      userId,
      amount,
      transactionId: transactionWithdrawl.id,
      transactionType: TransactionType.WITHDRAWL,
    };

    this.kafkaService.produce({
      eventName: EventNameEnum.TransactionSaved,
      data: dataWithdrawl,
    });

    const transactionDeposit =
      await this.transactionRepository.createTransaction({
        userId: recipient,
        amount,
        type: transactionType,
      });

    const dataDeposit: EventTransactionSavedData = {
      userId: recipient!,
      amount,
      transactionId: transactionDeposit.id,
      transactionType: TransactionType.DEPOSIT,
    };

    this.kafkaService.produce({
      eventName: EventNameEnum.TransactionSaved,
      data: dataDeposit,
    });
  }

  async updateStatus(params: EventBalanceChangedData): Promise<void> {
    const { transactionId, status } = params;
    let transactionStatus = TransactionStatus.COMPLETED;

    if (status === BalanceChanedStatus.FAILED) {
      transactionStatus = TransactionStatus.FAILED;
    }

    await this.transactionRepository.updateStatus(
      transactionId,
      transactionStatus,
    );
  }

  async getTransaction(id: string): Promise<TransactionDto> {
    return (await this.transactionRepository.findById(id))!;
  }

  async getTransactions(
    params: GetTransactionsFilterDto,
  ): Promise<{ items: TransactionDto[]; total: number }> {
    return this.transactionRepository.findByParams(params);
  }
}
