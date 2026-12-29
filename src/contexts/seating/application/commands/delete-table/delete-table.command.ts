import { Command } from '@nestjs/cqrs';

export class DeleteTableCommand extends Command<void> {
  constructor(
    readonly weddingId: string,
    readonly tableId: string,
  ) {
    super();
  }
}
