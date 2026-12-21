import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import type { Ticket } from '../../domain/models/ticket';
import type { TicketsRepository } from '../../domain/repositories/tickets.repository';
import type { TicketStatus } from '../../domain/types/ticket-status';
import type { TicketId } from '../../domain/value-objects/ticket-id';
import { TicketEntity } from '../entities/ticket.entity';
import { TicketMapper } from '../mappers/ticket.mapper';

@Injectable()
export class TicketsTypeormRepository implements TicketsRepository {
  constructor(
    @InjectRepository(TicketEntity) private readonly repository: Repository<TicketEntity>,
  ) {}

  async findById(weddingId: string, id: TicketId): Promise<Ticket | null> {
    const entity = await this.repository.findOneBy({ weddingId, id: id.value });
    return entity && TicketMapper.toDomain(entity);
  }

  async findByStatusesForUpdate(
    weddingId: string,
    statuses: readonly TicketStatus[],
  ): Promise<Ticket[]> {
    const entities = await this.repository.find({
      where: { weddingId, status: In([...statuses]) },
      order: { status: 'ASC', position: 'ASC' },
      lock: { mode: 'pessimistic_write' },
    });
    return entities.map(TicketMapper.toDomain);
  }

  countByStatus(weddingId: string, status: TicketStatus): Promise<number> {
    return this.repository.countBy({ weddingId, status });
  }

  async save(tickets: readonly Ticket[]): Promise<void> {
    await this.repository.save(tickets.map(TicketMapper.toPersistence));
  }

  async remove(ticket: Ticket): Promise<void> {
    await this.repository.delete({ weddingId: ticket.weddingId, id: ticket.id.value });
  }
}
