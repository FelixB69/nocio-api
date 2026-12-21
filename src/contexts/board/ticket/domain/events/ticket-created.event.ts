import type { DomainEvent } from '@/shared/domain/domain-event';

export class TicketCreated implements DomainEvent {
  constructor(
    readonly ticketId: string,
    readonly weddingId: string,
    readonly occurredAt: Date,
  ) {}
}
