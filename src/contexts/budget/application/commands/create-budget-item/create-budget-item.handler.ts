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
import { BudgetItem } from '../../../domain/models/budget-item';
import {
  BUDGET_ITEMS_REPOSITORY,
  type BudgetItemsRepository,
} from '../../../domain/repositories/budget-items.repository';
import { CreateBudgetItemCommand } from './create-budget-item.command';

@CommandHandler(CreateBudgetItemCommand)
export class CreateBudgetItemHandler implements ICommandHandler<CreateBudgetItemCommand> {
  constructor(
    @Inject(BUDGET_ITEMS_REPOSITORY) private readonly items: BudgetItemsRepository,
    @Inject(WEDDING_TRANSACTION) private readonly transaction: WeddingTransaction,
    @Inject(DOMAIN_EVENT_PUBLISHER) private readonly events: DomainEventPublisher,
  ) {}

  async execute({ weddingId, settings }: CreateBudgetItemCommand): Promise<string> {
    const item = BudgetItem.create({ weddingId, ...settings }, new Date());
    await this.transaction.run(weddingId, () => this.items.save(item));

    this.events.publishAll(item.pullDomainEvents());
    return item.id.value;
  }
}
