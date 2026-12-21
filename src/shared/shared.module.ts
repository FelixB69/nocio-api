import { Global, Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { DOMAIN_EVENT_PUBLISHER } from './application/domain-event-publisher';
import { WEDDING_TRANSACTION } from './application/wedding-transaction';
import { DomainEventPublisherEventBus } from './infrastructure/domain-event-publisher-event-bus';
import { WeddingTransactionTypeorm } from './infrastructure/wedding-transaction-typeorm';

@Global()
@Module({
  imports: [CqrsModule.forRoot()],
  providers: [
    { provide: WEDDING_TRANSACTION, useClass: WeddingTransactionTypeorm },
    { provide: DOMAIN_EVENT_PUBLISHER, useClass: DomainEventPublisherEventBus },
  ],
  exports: [CqrsModule, WEDDING_TRANSACTION, DOMAIN_EVENT_PUBLISHER],
})
export class SharedModule {}
