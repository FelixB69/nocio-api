import { Command } from '@nestjs/cqrs';

export class CreateWeddingCommand extends Command<string> {
  constructor(readonly userId: string) {
    super();
  }
}
