import { Command } from '@nestjs/cqrs';

export class JoinWeddingCommand extends Command<void> {
  constructor(
    readonly userId: string,
    readonly invitationCode: string,
  ) {
    super();
  }
}
