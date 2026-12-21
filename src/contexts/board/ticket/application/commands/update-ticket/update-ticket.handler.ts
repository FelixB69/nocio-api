import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import {
  CATEGORIES_REPOSITORY,
  type CategoriesRepository,
} from '@/contexts/board/category/domain/repositories/categories.repository';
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
import { TicketId } from '../../../domain/value-objects/ticket-id';
import { ensureCategoryExists } from '../../services/ensure-category-exists';
import { UpdateTicketCommand } from './update-ticket.command';

@CommandHandler(UpdateTicketCommand)
export class UpdateTicketHandler implements ICommandHandler<UpdateTicketCommand> {
  constructor(
    @Inject(TICKETS_REPOSITORY) private readonly tickets: TicketsRepository,
    @Inject(CATEGORIES_REPOSITORY) private readonly categories: CategoriesRepository,
    @Inject(WEDDING_TRANSACTION) private readonly transaction: WeddingTransaction,
    @Inject(DOMAIN_EVENT_PUBLISHER) private readonly events: DomainEventPublisher,
  ) {}

  async execute({ weddingId, ticketId, changes }: UpdateTicketCommand): Promise<void> {
    const updated = await this.transaction.run(weddingId, async () => {
      const ticket = await this.tickets.findById(weddingId, TicketId.from(ticketId));
      if (ticket === null) throw new TicketNotFoundError();
      await ensureCategoryExists(this.categories, weddingId, changes.categoryId);
      ticket.update(changes, new Date());
      await this.tickets.save([ticket]);
      return ticket;
    });

    this.events.publishAll(updated.pullDomainEvents());
  }
}
