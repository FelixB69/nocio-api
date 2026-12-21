import type { DomainEvent } from '@/shared/domain/domain-event';

export class TicketUpdated implements DomainEvent {
  constructor(
    readonly ticketId: string,
    readonly weddingId: string,
    readonly occurredAt: Date,
  ) {}
}
