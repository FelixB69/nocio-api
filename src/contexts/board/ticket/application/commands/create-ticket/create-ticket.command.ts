import { Command } from '@nestjs/cqrs';

export class CreateTicketCommand extends Command<string> {
  constructor(
    readonly weddingId: string,
    readonly title: string,
    readonly description: string | null,
    readonly categoryId: string | null,
    readonly dueDate: string | null,
  ) {
    super();
  }
}
