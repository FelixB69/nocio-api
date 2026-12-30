import { AggregateRoot } from '@/shared/domain/aggregate-root';
import { AmountInCents } from '@/shared/domain/amount-in-cents';
import { QuoteNotFoundError } from '../errors/budget.errors';
import { BudgetItemCreated } from '../events/budget-item-created.event';
import { BudgetItemDeleted } from '../events/budget-item-deleted.event';
import { BudgetItemQuotesChanged } from '../events/budget-item-quotes-changed.event';
import { BudgetItemUpdated } from '../events/budget-item-updated.event';
import { BudgetItemId } from '../value-objects/budget-item-id';
import { BudgetItemName } from '../value-objects/budget-item-name';
import { QuoteId } from '../value-objects/quote-id';
import { type NewQuote, Quote, type QuoteSnapshot } from './quote';

export interface BudgetItemSnapshot {
  readonly id: string;
  readonly weddingId: string;
  readonly name: string;
  readonly estimateInCents: number | null;
  readonly quotes: readonly QuoteSnapshot[];
  readonly selectedQuoteId: string | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface NewBudgetItem {
  readonly weddingId: string;
  readonly name: string;
  readonly estimateInCents: number | null;
}

export type BudgetItemSettings = Omit<NewBudgetItem, 'weddingId'>;

export interface BudgetItemChanges extends Partial<BudgetItemSettings> {
  readonly selectedQuoteId?: string | null;
}

interface BudgetItemProps {
  readonly name: BudgetItemName;
  readonly estimate: AmountInCents | null;
  readonly quotes: readonly Quote[];
  readonly selectedQuoteId: QuoteId | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export class BudgetItem extends AggregateRoot<BudgetItemId> {
  private constructor(
    id: BudgetItemId,
    weddingId: string,
    private props: BudgetItemProps,
  ) {
    super(id, weddingId);
  }

  static create({ weddingId, name, estimateInCents }: NewBudgetItem, now: Date): BudgetItem {
    const item = new BudgetItem(BudgetItemId.generate(), weddingId, {
      name: BudgetItemName.create(name),
      estimate: AmountInCents.createOrNull(estimateInCents),
      quotes: [],
      selectedQuoteId: null,
      createdAt: now,
      updatedAt: now,
    });
    item.addDomainEvent(new BudgetItemCreated(item.id.value, weddingId, now));
    return item;
  }

  static reconstitute(snapshot: BudgetItemSnapshot): BudgetItem {
    return new BudgetItem(BudgetItemId.from(snapshot.id), snapshot.weddingId, {
      name: BudgetItemName.create(snapshot.name),
      estimate: AmountInCents.createOrNull(snapshot.estimateInCents),
      quotes: snapshot.quotes.map((quote) => Quote.reconstitute(quote)),
      selectedQuoteId:
        snapshot.selectedQuoteId === null ? null : QuoteId.from(snapshot.selectedQuoteId),
      createdAt: snapshot.createdAt,
      updatedAt: snapshot.updatedAt,
    });
  }

  update(changes: BudgetItemChanges, now: Date): void {
    const { props } = this;
    const name = changes.name === undefined ? props.name : BudgetItemName.create(changes.name);
    const estimate =
      changes.estimateInCents === undefined
        ? props.estimate
        : AmountInCents.createOrNull(changes.estimateInCents);
    const selectedQuoteId =
      changes.selectedQuoteId === undefined
        ? props.selectedQuoteId
        : this.findQuoteId(changes.selectedQuoteId);
    const isUnchanged =
      name.equals(props.name) &&
      estimate?.value === props.estimate?.value &&
      selectedQuoteId?.value === props.selectedQuoteId?.value;
    if (isUnchanged) return;

    this.props = { ...props, name, estimate, selectedQuoteId, updatedAt: now };
    this.addDomainEvent(new BudgetItemUpdated(this.id.value, this.weddingId, now));
  }

  addQuote(newQuote: NewQuote, now: Date): string {
    const quote = Quote.create(newQuote);
    if (this.props.quotes.length === 0) {
      this.props = { ...this.props, selectedQuoteId: quote.id };
    }
    this.replaceQuotes([...this.props.quotes, quote], now);
    return quote.id.value;
  }

  updateQuote(quoteId: string, changes: Partial<NewQuote>, now: Date): void {
    const quote = this.getQuote(quoteId);
    const updated = quote.update(changes);
    if (updated === quote) return;
    this.replaceQuotes(
      this.props.quotes.map((current) => (current === quote ? updated : current)),
      now,
    );
  }

  removeQuote(quoteId: string, now: Date): void {
    const quote = this.getQuote(quoteId);
    if (quote.id.equals(this.props.selectedQuoteId)) {
      this.props = { ...this.props, selectedQuoteId: null };
    }
    this.replaceQuotes(
      this.props.quotes.filter((current) => current !== quote),
      now,
    );
  }

  delete(now: Date): void {
    this.addDomainEvent(new BudgetItemDeleted(this.id.value, this.weddingId, now));
  }

  toSnapshot(): BudgetItemSnapshot {
    const { name, estimate, quotes, selectedQuoteId, createdAt, updatedAt } = this.props;
    return {
      id: this.id.value,
      weddingId: this.weddingId,
      name: name.value,
      estimateInCents: estimate?.value ?? null,
      quotes: quotes.map((quote) => quote.toSnapshot()),
      selectedQuoteId: selectedQuoteId?.value ?? null,
      createdAt,
      updatedAt,
    };
  }

  private findQuoteId(quoteId: string | null): QuoteId | null {
    return quoteId === null ? null : this.getQuote(quoteId).id;
  }

  private getQuote(rawId: string): Quote {
    const id = QuoteId.from(rawId);
    const quote = this.props.quotes.find((current) => current.id.equals(id));
    if (!quote) throw new QuoteNotFoundError();
    return quote;
  }

  private replaceQuotes(quotes: readonly Quote[], now: Date): void {
    this.props = { ...this.props, quotes, updatedAt: now };
    this.addDomainEvent(new BudgetItemQuotesChanged(this.id.value, this.weddingId, now));
  }
}
