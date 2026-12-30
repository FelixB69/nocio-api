import type { DomainEvent } from '@/shared/domain/domain-event';

export class BudgetItemQuotesChanged implements DomainEvent {
  constructor(
    readonly budgetItemId: string,
    readonly weddingId: string,
    readonly occurredAt: Date,
  ) {}
}
