import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { GuestId } from '@/contexts/guest/domain/value-objects/guest-id';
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
import { RemoveGuestFromTableCommand } from './remove-guest-from-table.command';

@CommandHandler(RemoveGuestFromTableCommand)
export class RemoveGuestFromTableHandler implements ICommandHandler<RemoveGuestFromTableCommand> {
  constructor(
    @Inject(SEATING_TABLES_REPOSITORY) private readonly tables: SeatingTablesRepository,
    @Inject(WEDDING_TRANSACTION) private readonly transaction: WeddingTransaction,
    @Inject(DOMAIN_EVENT_PUBLISHER) private readonly events: DomainEventPublisher,
  ) {}

  async execute({ weddingId, tableId, guestId }: RemoveGuestFromTableCommand): Promise<void> {
    const changed = await this.transaction.run(weddingId, async () => {
      const table = await this.tables.findById(weddingId, TableId.from(tableId));
      if (table === null) throw new TableNotFoundError();
      table.removeGuests([GuestId.from(guestId).value], new Date());
      await this.tables.save(table);
      return table;
    });

    this.events.publishAll(changed.pullDomainEvents());
  }
}
