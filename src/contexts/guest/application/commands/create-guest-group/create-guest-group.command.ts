import { Command } from '@nestjs/cqrs';
import type { NewGuest } from '../../../domain/models/guest-group';

export class CreateGuestGroupCommand extends Command<string> {
  constructor(
    readonly weddingId: string,
    readonly name: string,
    readonly guests: readonly NewGuest[],
  ) {
    super();
  }
}
