export const BUDGET_ITEMS_READ_REPOSITORY = Symbol('BUDGET_ITEMS_READ_REPOSITORY');

export interface QuoteReadModel {
  readonly id: string;
  readonly vendorName: string;
  readonly fixedPriceInCents: number;
  readonly pricePerPersonInCents: number;
}

export interface BudgetItemReadModel {
  readonly id: string;
  readonly name: string;
  readonly estimateInCents: number | null;
  readonly quotes: QuoteReadModel[];
  readonly selectedQuoteId: string | null;
}

export interface BudgetItemsReadRepository {
  findAll(weddingId: string): Promise<BudgetItemReadModel[]>;
}
