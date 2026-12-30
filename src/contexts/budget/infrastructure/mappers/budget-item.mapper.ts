import { BudgetItem } from '../../domain/models/budget-item';
import { BudgetItemEntity } from '../entities/budget-item.entity';
import { QuoteEntity } from '../entities/quote.entity';

export const findSelectedQuoteId = (quotes: readonly QuoteEntity[]): string | null =>
  quotes.find(({ isSelected }) => isSelected)?.id ?? null;

export const BudgetItemMapper = {
  toDomain: (entity: BudgetItemEntity): BudgetItem =>
    BudgetItem.reconstitute({ ...entity, selectedQuoteId: findSelectedQuoteId(entity.quotes) }),

  toPersistence: (item: BudgetItem): BudgetItemEntity => {
    const { quotes, selectedQuoteId, ...snapshot } = item.toSnapshot();
    return Object.assign(new BudgetItemEntity(), {
      ...snapshot,
      quotes: quotes.map((quote, position) =>
        Object.assign(new QuoteEntity(), {
          ...quote,
          budgetItemId: snapshot.id,
          isSelected: quote.id === selectedQuoteId,
          position,
        }),
      ),
    });
  },
};
