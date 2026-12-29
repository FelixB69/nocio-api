import { Command } from '@nestjs/cqrs';

export class SeatGuestsCommand extends Command<void> {
  constructor(
    readonly weddingId: string,
    readonly tableId: string,
    readonly guestIds: readonly string[],
  ) {
    super();
  }
}
