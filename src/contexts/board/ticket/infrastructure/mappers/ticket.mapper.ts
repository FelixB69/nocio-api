import { Ticket } from '../../domain/models/ticket';
import { TicketEntity } from '../entities/ticket.entity';

export const TicketMapper = {
  toDomain: (entity: TicketEntity): Ticket => Ticket.reconstitute(entity),

  toPersistence: (ticket: Ticket): TicketEntity =>
    Object.assign(new TicketEntity(), ticket.toSnapshot()),
};
