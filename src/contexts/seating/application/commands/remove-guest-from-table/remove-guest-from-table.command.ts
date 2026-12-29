import { Command } from '@nestjs/cqrs';

export class RemoveGuestFromTableCommand extends Command<void> {
  constructor(
    readonly weddingId: string,
    readonly tableId: string,
    readonly guestId: string,
  ) {
    super();
  }
}
