import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { GuestStatus } from '@/contexts/guest/domain/types/guest-status';
import { GuestId } from '@/contexts/guest/domain/value-objects/guest-id';
import {
  DOMAIN_EVENT_PUBLISHER,
  type DomainEventPublisher,
} from '@/shared/application/domain-event-publisher';
import {
  WEDDING_TRANSACTION,
  type WeddingTransaction,
} from '@/shared/application/wedding-transaction';
import {
  DeclinedGuestError,
  SeatedGuestNotFoundError,
  TableNotFoundError,
} from '../../../domain/errors/seating.errors';
import {
  GUEST_ANSWERS_REPOSITORY,
  type GuestAnswersRepository,
} from '../../../domain/repositories/guest-answers.repository';
import {
  SEATING_TABLES_REPOSITORY,
  type SeatingTablesRepository,
} from '../../../domain/repositories/seating-tables.repository';
import { TableId } from '../../../domain/value-objects/table-id';
import { SeatGuestsCommand } from './seat-guests.command';

@CommandHandler(SeatGuestsCommand)
export class SeatGuestsHandler implements ICommandHandler<SeatGuestsCommand> {
  constructor(
    @Inject(SEATING_TABLES_REPOSITORY) private readonly tables: SeatingTablesRepository,
    @Inject(GUEST_ANSWERS_REPOSITORY) private readonly guestAnswers: GuestAnswersRepository,
    @Inject(WEDDING_TRANSACTION) private readonly transaction: WeddingTransaction,
    @Inject(DOMAIN_EVENT_PUBLISHER) private readonly events: DomainEventPublisher,
  ) {}

  async execute(command: SeatGuestsCommand): Promise<void> {
    const { weddingId, tableId } = command;
    const guestIds = command.guestIds.map((id) => GuestId.from(id).value);

    const changed = await this.transaction.run(weddingId, async () => {
      const table = await this.tables.findById(weddingId, TableId.from(tableId));
      if (table === null) throw new TableNotFoundError();
      await this.checkGuests(weddingId, guestIds);
      const currentTables = await this.tables.findByGuestIds(weddingId, guestIds);
      const previousTables = currentTables.filter(({ id }) => !id.equals(table.id));

      const now = new Date();
      table.seatGuests(guestIds, now);
      for (const previousTable of previousTables) {
        previousTable.removeGuests(guestIds, now);
        await this.tables.save(previousTable);
      }
      await this.tables.save(table);
      return [...previousTables, table];
    });

    this.events.publishAll(changed.flatMap((table) => table.pullDomainEvents()));
  }

  private async checkGuests(weddingId: string, guestIds: readonly string[]): Promise<void> {
    const statuses = await this.guestAnswers.findStatuses(weddingId, guestIds);
    if (guestIds.some((id) => !statuses.has(id))) throw new SeatedGuestNotFoundError();
    if (guestIds.some((id) => statuses.get(id) === GuestStatus.DECLINED)) {
      throw new DeclinedGuestError();
    }
  }
}
