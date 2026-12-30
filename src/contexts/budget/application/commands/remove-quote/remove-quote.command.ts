import { Command } from '@nestjs/cqrs';

export class RemoveQuoteCommand extends Command<void> {
  constructor(
    readonly weddingId: string,
    readonly budgetItemId: string,
    readonly quoteId: string,
  ) {
    super();
  }
}
