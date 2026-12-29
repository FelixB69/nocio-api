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
import {
  CoupleTableAlreadyExistsError,
  TableNotFoundError,
} from '../../../domain/errors/seating.errors';
import {
  SEATING_TABLES_REPOSITORY,
  type SeatingTablesRepository,
} from '../../../domain/repositories/seating-tables.repository';
import { TableId } from '../../../domain/value-objects/table-id';
import { UpdateTableCommand } from './update-table.command';

@CommandHandler(UpdateTableCommand)
export class UpdateTableHandler implements ICommandHandler<UpdateTableCommand> {
  constructor(
    @Inject(SEATING_TABLES_REPOSITORY) private readonly tables: SeatingTablesRepository,
    @Inject(WEDDING_TRANSACTION) private readonly transaction: WeddingTransaction,
    @Inject(DOMAIN_EVENT_PUBLISHER) private readonly events: DomainEventPublisher,
  ) {}

  async execute({ weddingId, tableId, changes }: UpdateTableCommand): Promise<void> {
    const updated = await this.transaction.run(weddingId, async () => {
      const table = await this.tables.findById(weddingId, TableId.from(tableId));
      if (table === null) throw new TableNotFoundError();
      if (changes.isCoupleTable) await this.checkOnlyCoupleTable(weddingId, table.id);
      table.update(changes, new Date());
      await this.tables.save(table);
      return table;
    });

    this.events.publishAll(updated.pullDomainEvents());
  }

  private async checkOnlyCoupleTable(weddingId: string, id: TableId): Promise<void> {
    const coupleTable = await this.tables.findCoupleTable(weddingId);
    if (coupleTable && !coupleTable.id.equals(id)) throw new CoupleTableAlreadyExistsError();
  }
}
