import { Command } from '@nestjs/cqrs';
import type { TicketStatus } from '../../../domain/types/ticket-status';

export class MoveTicketCommand extends Command<void> {
  constructor(
    readonly weddingId: string,
    readonly ticketId: string,
    readonly status: TicketStatus,
    /** Index in the target column once the ticket has left its current place. */
    readonly position: number,
  ) {
    super();
  }
}
