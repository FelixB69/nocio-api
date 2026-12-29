import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import {
  DOMAIN_EVENT_PUBLISHER,
  type DomainEventPublisher,
} from '@/shared/application/domain-event-publisher';
import {
  WEDDING_TRANSACTION,
  type WeddingTransaction,
} from '@/shared/application/wedding-transaction';
import { CoupleTableAlreadyExistsError } from '../../../domain/errors/seating.errors';
import { SeatingTable } from '../../../domain/models/seating-table';
import {
  SEATING_TABLES_REPOSITORY,
  type SeatingTablesRepository,
} from '../../../domain/repositories/seating-tables.repository';
import { CreateTableCommand } from './create-table.command';

@CommandHandler(CreateTableCommand)
export class CreateTableHandler implements ICommandHandler<CreateTableCommand> {
  constructor(
    @Inject(SEATING_TABLES_REPOSITORY) private readonly tables: SeatingTablesRepository,
    @Inject(WEDDING_TRANSACTION) private readonly transaction: WeddingTransaction,
    @Inject(DOMAIN_EVENT_PUBLISHER) private readonly events: DomainEventPublisher,
  ) {}

  async execute({ weddingId, settings }: CreateTableCommand): Promise<string> {
    const table = SeatingTable.create({ weddingId, ...settings }, new Date());
    await this.transaction.run(weddingId, async () => {
      if (settings.isCoupleTable && (await this.tables.findCoupleTable(weddingId))) {
        throw new CoupleTableAlreadyExistsError();
      }
      await this.tables.save(table);
    });

    this.events.publishAll(table.pullDomainEvents());
    return table.id.value;
  }
}
