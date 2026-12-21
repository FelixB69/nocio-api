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
import { Ticket } from '../../../domain/models/ticket';
import {
  TICKETS_REPOSITORY,
  type TicketsRepository,
} from '../../../domain/repositories/tickets.repository';
import { TicketStatus } from '../../../domain/types/ticket-status';
import { ensureCategoryExists } from '../../services/ensure-category-exists';
import { CreateTicketCommand } from './create-ticket.command';

@CommandHandler(CreateTicketCommand)
export class CreateTicketHandler implements ICommandHandler<CreateTicketCommand> {
  constructor(
    @Inject(TICKETS_REPOSITORY) private readonly tickets: TicketsRepository,
    @Inject(CATEGORIES_REPOSITORY) private readonly categories: CategoriesRepository,
    @Inject(WEDDING_TRANSACTION) private readonly transaction: WeddingTransaction,
    @Inject(DOMAIN_EVENT_PUBLISHER) private readonly events: DomainEventPublisher,
  ) {}

  async execute({ weddingId, ...input }: CreateTicketCommand): Promise<string> {
    const ticket = await this.transaction.run(weddingId, async () => {
      await ensureCategoryExists(this.categories, weddingId, input.categoryId);
      const position = await this.tickets.countByStatus(weddingId, TicketStatus.TODO);
      const created = Ticket.create({ weddingId, ...input, position }, new Date());
      await this.tickets.save([created]);
      return created;
    });

    this.events.publishAll(ticket.pullDomainEvents());
    return ticket.id.value;
  }
}
