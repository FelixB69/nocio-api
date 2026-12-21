import { Command } from '@nestjs/cqrs';
import type { TicketChanges } from '../../../domain/models/ticket';

export class UpdateTicketCommand extends Command<void> {
  constructor(
    readonly weddingId: string,
    readonly ticketId: string,
    readonly changes: TicketChanges,
  ) {
    super();
  }
}
