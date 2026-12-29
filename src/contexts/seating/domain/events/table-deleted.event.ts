import type { DomainEvent } from '@/shared/domain/domain-event';

export class TableDeleted implements DomainEvent {
  constructor(
    readonly tableId: string,
    readonly weddingId: string,
    readonly occurredAt: Date,
  ) {}
}
