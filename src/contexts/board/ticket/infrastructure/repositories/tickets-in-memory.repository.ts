import type { Ticket } from '../../domain/models/ticket';
import type { TicketsRepository } from '../../domain/repositories/tickets.repository';
import type { TicketStatus } from '../../domain/types/ticket-status';
import type { TicketId } from '../../domain/value-objects/ticket-id';
import type { TicketEntity } from '../entities/ticket.entity';
import { TicketMapper } from '../mappers/ticket.mapper';

/** For the handler tests. Stores rows, so that an unsaved change is not visible. */
export class TicketsInMemoryRepository implements TicketsRepository {
  readonly rows = new Map<string, TicketEntity>();

  constructor(tickets: Ticket[] = []) {
    tickets.forEach((ticket) => this.store(ticket));
  }

  async findById(weddingId: string, id: TicketId): Promise<Ticket | null> {
    return this.all(weddingId).find((ticket) => ticket.id.equals(id)) ?? null;
  }

  async findByStatusesForUpdate(
    weddingId: string,
    statuses: readonly TicketStatus[],
  ): Promise<Ticket[]> {
    return this.all(weddingId).filter((ticket) => statuses.includes(ticket.status));
  }

  async countByStatus(weddingId: string, status: TicketStatus): Promise<number> {
    return this.all(weddingId).filter((ticket) => ticket.status === status).length;
  }

  async save(tickets: readonly Ticket[]): Promise<void> {
    tickets.forEach((ticket) => this.store(ticket));
  }

  async remove(ticket: Ticket): Promise<void> {
    this.rows.delete(ticket.id.value);
  }

  private store(ticket: Ticket): void {
    this.rows.set(ticket.id.value, TicketMapper.toPersistence(ticket));
  }

  private all(weddingId: string): Ticket[] {
    return [...this.rows.values()]
      .filter((row) => row.weddingId === weddingId)
      .map(TicketMapper.toDomain);
  }
}
