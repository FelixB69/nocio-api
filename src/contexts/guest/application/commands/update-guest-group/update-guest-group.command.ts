import { Command } from '@nestjs/cqrs';
import type { GuestGroupChanges } from '../../../domain/models/guest-group';

export class UpdateGuestGroupCommand extends Command<void> {
  constructor(
    readonly weddingId: string,
    readonly guestGroupId: string,
    readonly changes: GuestGroupChanges,
  ) {
    super();
  }
}
