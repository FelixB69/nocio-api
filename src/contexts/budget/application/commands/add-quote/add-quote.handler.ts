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
import { BudgetItemNotFoundError } from '../../../domain/errors/budget.errors';
import {
  BUDGET_ITEMS_REPOSITORY,
  type BudgetItemsRepository,
} from '../../../domain/repositories/budget-items.repository';
import { BudgetItemId } from '../../../domain/value-objects/budget-item-id';
import { AddQuoteCommand } from './add-quote.command';

@CommandHandler(AddQuoteCommand)
export class AddQuoteHandler implements ICommandHandler<AddQuoteCommand> {
  constructor(
    @Inject(BUDGET_ITEMS_REPOSITORY) private readonly items: BudgetItemsRepository,
    @Inject(WEDDING_TRANSACTION) private readonly transaction: WeddingTransaction,
    @Inject(DOMAIN_EVENT_PUBLISHER) private readonly events: DomainEventPublisher,
  ) {}

  async execute({ weddingId, budgetItemId, quote }: AddQuoteCommand): Promise<string> {
    const { item, quoteId } = await this.transaction.run(weddingId, async () => {
      const item = await this.items.findById(weddingId, BudgetItemId.from(budgetItemId));
      if (item === null) throw new BudgetItemNotFoundError();
      const quoteId = item.addQuote(quote, new Date());
      await this.items.save(item);
      return { item, quoteId };
    });

    this.events.publishAll(item.pullDomainEvents());
    return quoteId;
  }
}
