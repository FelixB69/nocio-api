import type { DomainEvent } from '@/shared/domain/domain-event';

export class TableGuestsChanged implements DomainEvent {
  constructor(
    readonly tableId: string,
    readonly weddingId: string,
    readonly occurredAt: Date,
  ) {}
}
