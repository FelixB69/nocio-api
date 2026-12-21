import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import {
  DOMAIN_EVENT_PUBLISHER,
  type DomainEventPublisher,
} from '@/shared/application/domain-event-publisher';
import {
  WEDDING_TRANSACTION,
  type WeddingTransaction,
} from '@/shared/application/wedding-transaction';
import { TicketNotFoundError } from '../../../domain/errors/ticket.errors';
import {
  TICKETS_REPOSITORY,
  type TicketsRepository,
} from '../../../domain/repositories/tickets.repository';
import { TicketReorderingService } from '../../../domain/services/ticket-reordering.service';
import { TicketId } from '../../../domain/value-objects/ticket-id';
import { DeleteTicketCommand } from './delete-ticket.command';

@CommandHandler(DeleteTicketCommand)
export class DeleteTicketHandler implements ICommandHandler<DeleteTicketCommand> {
  constructor(
    @Inject(TICKETS_REPOSITORY) private readonly tickets: TicketsRepository,
    private readonly reordering: TicketReorderingService,
    @Inject(WEDDING_TRANSACTION) private readonly transaction: WeddingTransaction,
    @Inject(DOMAIN_EVENT_PUBLISHER) private readonly events: DomainEventPublisher,
  ) {}

  async execute({ weddingId, ticketId }: DeleteTicketCommand): Promise<void> {
    const deleted = await this.transaction.run(weddingId, async () => {
      const ticket = await this.tickets.findById(weddingId, TicketId.from(ticketId));
      if (ticket === null) throw new TicketNotFoundError();
      const column = await this.tickets.findByStatusesForUpdate(weddingId, [ticket.status]);
      ticket.delete(new Date());
      await this.tickets.remove(ticket);
      await this.tickets.save(this.reordering.closeGap(ticket, column));
      return ticket;
    });

    this.events.publishAll(deleted.pullDomainEvents());
  }
}
