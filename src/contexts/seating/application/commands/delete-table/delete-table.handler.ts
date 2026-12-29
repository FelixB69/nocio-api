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
import { TableNotFoundError } from '../../../domain/errors/seating.errors';
import {
  SEATING_TABLES_REPOSITORY,
  type SeatingTablesRepository,
} from '../../../domain/repositories/seating-tables.repository';
import { TableId } from '../../../domain/value-objects/table-id';
import { DeleteTableCommand } from './delete-table.command';

@CommandHandler(DeleteTableCommand)
export class DeleteTableHandler implements ICommandHandler<DeleteTableCommand> {
  constructor(
    @Inject(SEATING_TABLES_REPOSITORY) private readonly tables: SeatingTablesRepository,
    @Inject(WEDDING_TRANSACTION) private readonly transaction: WeddingTransaction,
    @Inject(DOMAIN_EVENT_PUBLISHER) private readonly events: DomainEventPublisher,
  ) {}

  async execute({ weddingId, tableId }: DeleteTableCommand): Promise<void> {
    const deleted = await this.transaction.run(weddingId, async () => {
      const table = await this.tables.findById(weddingId, TableId.from(tableId));
      if (table === null) throw new TableNotFoundError();
      table.delete(new Date());
      await this.tables.remove(table);
      return table;
    });

    this.events.publishAll(deleted.pullDomainEvents());
  }
}
