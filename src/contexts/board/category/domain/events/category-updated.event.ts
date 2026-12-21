import type { DomainEvent } from '@/shared/domain/domain-event';

export class CategoryUpdated implements DomainEvent {
  constructor(
    readonly categoryId: string,
    readonly weddingId: string,
    readonly occurredAt: Date,
  ) {}
}
