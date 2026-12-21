import { InvalidTicketPositionError } from '../errors/ticket.errors';
import type { Ticket } from '../models/ticket';
import type { TicketStatus } from '../types/ticket-status';

interface Move {
  readonly ticket: Ticket;
  /** Every ticket of the source and target columns, including the moved one. */
  readonly tickets: readonly Ticket[];
  readonly status: TicketStatus;
  /** Index in the target column once the ticket has left its current place. */
  readonly position: number;
  readonly now: Date;
}

/** Keeps the positions of each column equal to 0..n-1. Returns only the tickets it changed. */
export class TicketReorderingService {
  move({ ticket, tickets, status, position, now }: Move): Ticket[] {
    if (!Number.isInteger(position) || position < 0) throw new InvalidTicketPositionError();

    const target = columnWithout(ticket, tickets, status);
    const index = Math.min(position, target.length);
    if (status === ticket.status && index === ticket.position) return [];

    const source = status === ticket.status ? [] : columnWithout(ticket, tickets, ticket.status);
    ticket.moveTo(status, index, now);
    target.splice(index, 0, ticket);

    return [ticket, ...renumber(source), ...renumber(target)];
  }

  closeGap(removed: Ticket, column: readonly Ticket[]): Ticket[] {
    return renumber(columnWithout(removed, column, removed.status));
  }
}

function columnWithout(
  excluded: Ticket,
  tickets: readonly Ticket[],
  status: TicketStatus,
): Ticket[] {
  return tickets
    .filter((ticket) => ticket.status === status && !ticket.id.equals(excluded.id))
    .sort((left, right) => left.position - right.position);
}

function renumber(column: readonly Ticket[]): Ticket[] {
  return column.filter((ticket, index) => {
    if (ticket.position === index) return false;
    ticket.shiftTo(index);
    return true;
  });
}
