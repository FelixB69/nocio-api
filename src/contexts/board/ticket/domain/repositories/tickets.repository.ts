import type { Ticket } from '../models/ticket';
import type { TicketStatus } from '../types/ticket-status';
import type { TicketId } from '../value-objects/ticket-id';

export const TICKETS_REPOSITORY = Symbol('TICKETS_REPOSITORY');

export interface TicketsRepository {
  findById(weddingId: string, id: TicketId): Promise<Ticket | null>;

  findByStatusesForUpdate(weddingId: string, statuses: readonly TicketStatus[]): Promise<Ticket[]>;

  countByStatus(weddingId: string, status: TicketStatus): Promise<number>;

  save(tickets: readonly Ticket[]): Promise<void>;

  remove(ticket: Ticket): Promise<void>;
}
