import { Command } from '@nestjs/cqrs';

export class DeleteGuestGroupCommand extends Command<void> {
  constructor(
    readonly weddingId: string,
    readonly guestGroupId: string,
  ) {
    super();
  }
}
