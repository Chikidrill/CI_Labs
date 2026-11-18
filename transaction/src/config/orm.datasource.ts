import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import migrations from '../module/database/migrations/index.js';
import { TransactionEntity } from '../module/transaction/entities/transaction.entity.js';

dotenv.config({ path: '.env' });

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  port: +process.env.DB_PORT!,

  synchronize: false,
  entities: [TransactionEntity],
  migrations,

  migrationsRun: process.env.DB_MIGRATIONS_RUN === 'true',
  migrationsTableName: process.env.DB_MIGRATIONS_TABLE_NAME,
});
