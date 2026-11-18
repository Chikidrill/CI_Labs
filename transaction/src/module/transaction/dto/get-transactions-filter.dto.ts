import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { TransactionStatus, TransactionType } from '../transaction.types.js';

export class GetTransactionsFilterDto {
  @ApiProperty({
    description: 'Идентификаторы транзакций',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsString({ each: true })
  @Expose()
  ids?: string[];

  @ApiProperty({
    description: 'Идентификаторы пользователей',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsString({ each: true })
  @Expose()
  userIds?: string[];

  @ApiProperty({
    description: 'Суммы транзакций',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsString({ each: true })
  @Expose()
  amounts?: string[];

  @ApiProperty({
    description: 'Тип транзакции',
    enum: TransactionType,
    required: false,
  })
  @IsOptional()
  @IsEnum(TransactionType)
  @Expose()
  type?: TransactionType;

  @ApiProperty({
    description: 'Статус транзакции',
    enum: TransactionStatus,
    required: false,
  })
  @IsOptional()
  @IsEnum(TransactionStatus)
  @Expose()
  status?: TransactionStatus;

  @ApiProperty({
    type: Number,
    required: false,
    example: 20,
  })
  @IsOptional()
  @IsNumber()
  readonly take?: number;

  @ApiProperty({
    type: Number,
    required: false,
    example: 20,
  })
  @IsOptional()
  @IsNumber()
  readonly skip?: number;
}
