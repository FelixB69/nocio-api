import { Global, Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import type { AppConfig } from '@/config/app-config';
import { APP_CONFIG } from '@/config/config.module';
import { DOMAIN_EVENT_PUBLISHER } from './application/domain-event-publisher';
import { MAILER, type Mailer } from './application/mailer';
import { WEDDING_TRANSACTION } from './application/wedding-transaction';
import { DomainEventPublisherEventBus } from './infrastructure/domain-event-publisher-event-bus';
import { MailerConsole } from './infrastructure/mailer-console';
import { MailerSmtp } from './infrastructure/mailer-smtp';
import { WeddingTransactionTypeorm } from './infrastructure/wedding-transaction-typeorm';

@Global()
@Module({
  imports: [CqrsModule.forRoot()],
  providers: [
    { provide: WEDDING_TRANSACTION, useClass: WeddingTransactionTypeorm },
    { provide: DOMAIN_EVENT_PUBLISHER, useClass: DomainEventPublisherEventBus },
    {
      provide: MAILER,
      inject: [APP_CONFIG],
      useFactory: ({ smtpUrl, mailFrom }: AppConfig): Mailer =>
        smtpUrl === null ? new MailerConsole() : new MailerSmtp(smtpUrl, mailFrom),
    },
  ],
  exports: [CqrsModule, WEDDING_TRANSACTION, DOMAIN_EVENT_PUBLISHER, MAILER],
})
export class SharedModule {}
