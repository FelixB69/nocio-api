import type { DomainEvent } from '@/shared/domain/domain-event';

export class BudgetItemCreated implements DomainEvent {
  constructor(
    readonly budgetItemId: string,
    readonly weddingId: string,
    readonly occurredAt: Date,
  ) {}
}
