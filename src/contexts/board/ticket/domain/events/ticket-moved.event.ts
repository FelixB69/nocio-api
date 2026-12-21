import type { DomainEvent } from '@/shared/domain/domain-event';
import type { TicketPlace } from '../types/ticket-place';

export class TicketMoved implements DomainEvent {
  constructor(
    readonly ticketId: string,
    readonly weddingId: string,
    readonly from: TicketPlace,
    readonly to: TicketPlace,
    readonly occurredAt: Date,
  ) {}
}
