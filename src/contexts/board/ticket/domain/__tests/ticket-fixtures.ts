import { Ticket } from '../models/ticket';
import { TicketStatus } from '../types/ticket-status';
import { TicketId } from '../value-objects/ticket-id';

export const WEDDING_ID = '00000000-0000-4000-8000-000000000001';
export const YESTERDAY = new Date('2027-01-01T10:00:00Z');
export const NOW = new Date('2027-01-02T10:00:00Z');

export function aTicket(overrides: Partial<ReturnType<Ticket['toSnapshot']>> = {}): Ticket {
  return Ticket.reconstitute({
    id: TicketId.generate().value,
    weddingId: WEDDING_ID,
    title: 'Réserver le lieu',
    description: null,
    status: TicketStatus.TODO,
    position: 0,
    categoryId: null,
    createdAt: YESTERDAY,
    updatedAt: YESTERDAY,
    ...overrides,
  });
}

/** One ticket per title, positioned in the given order. */
export function aColumn(status: TicketStatus, titles: string[]): Ticket[] {
  return titles.map((title, position) => aTicket({ status, title, position }));
}
