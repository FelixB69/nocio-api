import { Command } from '@nestjs/cqrs';
import type { GuestAnswer } from '../../../domain/models/guest-group';

export class AnswerForGuestsCommand extends Command<void> {
  constructor(
    readonly weddingId: string,
    readonly guestGroupId: string,
    readonly answers: readonly GuestAnswer[],
  ) {
    super();
  }
}
