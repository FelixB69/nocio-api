import { Command } from '@nestjs/cqrs';

export class DeleteTicketCommand extends Command<void> {
  constructor(
    readonly weddingId: string,
    readonly ticketId: string,
  ) {
    super();
  }
}
