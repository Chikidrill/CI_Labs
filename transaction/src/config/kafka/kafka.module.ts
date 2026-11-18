import { Module } from '@nestjs/common';
import { type ClientProvider, ClientsModule } from '@nestjs/microservices';
import { KAFKA_CLIENT } from './kafka.constant.js';
import { kafkaOptionsFactory } from './kafka.config.js';
import { KafkaService } from './kafka.service.js';

@Module({
  imports: [
    ClientsModule.registerAsync([
      {
        name: KAFKA_CLIENT,
        inject: [],
        useFactory: async (): Promise<ClientProvider> => kafkaOptionsFactory(),
      },
    ]),
  ],
  providers: [KafkaService],
  exports: [KafkaService],
})
export class KafkaModule {}
