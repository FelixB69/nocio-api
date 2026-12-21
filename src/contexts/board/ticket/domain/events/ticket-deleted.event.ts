import type { DomainEvent } from '@/shared/domain/domain-event';

export class TicketDeleted implements DomainEvent {
  constructor(
    readonly ticketId: string,
    readonly weddingId: string,
    readonly occurredAt: Date,
  ) {}
}
