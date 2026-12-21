import { Command } from '@nestjs/cqrs';

/** Resolves to the id of the new ticket. */
export class CreateTicketCommand extends Command<string> {
  constructor(
    readonly weddingId: string,
    readonly title: string,
    readonly description: string | null,
    readonly categoryId: string | null,
  ) {
    super();
  }
}
